import express, { Request, Response } from 'express';
import { Visit, Customer } from '../models';
import mongoose from 'mongoose';
import { getFrequentItems, getFrequentItemCustomers, Transaction } from '../utils/apriori';

const router = express.Router();
console.log("DEBUG: Reports Router Loaded");


// ------------------------------
// GET /api/reports/revenue
// ------------------------------
router.get('/revenue', async (req: Request, res: Response) => {
    try {
        const now = new Date();
        const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

        // Aggregation: current month revenue
        const currentMonthAgg = await Visit.aggregate([
            { $match: { visit_date: { $gte: startOfCurrentMonth } } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount_spent" },
                    customerVisits: { $push: "$customer_id" }
                }
            }
        ]);

        const currentRevenue = currentMonthAgg[0]?.totalRevenue || 0;
        const currentCustomers = currentMonthAgg[0]?.customerVisits || [];

        // Aggregation: last month revenue
        const lastMonthAgg = await Visit.aggregate([
            { $match: { visit_date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
            { $group: { _id: null, totalRevenue: { $sum: "$amount_spent" } } }
        ]);

        const lastRevenue = lastMonthAgg[0]?.totalRevenue || 0;

        const growthPercentage = lastRevenue > 0 ? ((currentRevenue - lastRevenue) / lastRevenue) * 100
            : currentRevenue > 0 ? 100 : 0;

        // ------------------------------
        // Loyalty Impact (repeat customers)
        // ------------------------------
        const repeatCustomersAgg = await Visit.aggregate([
            {
                $group: {
                    _id: "$customer_id",
                    visits: { $sum: 1 },
                    revenue: { $sum: "$amount_spent" }
                }
            },
            { $match: { visits: { $gt: 1 } } } // Only repeat customers
        ]);

        // Total revenue from repeat customers for current month
        const repeatCustomerIds = repeatCustomersAgg.map(r => r._id);
        const loyaltyRevenueAgg = await Visit.aggregate([
            {
                $match: {
                    visit_date: { $gte: startOfCurrentMonth },
                    customer_id: { $in: repeatCustomerIds }
                }
            },
            { $group: { _id: null, revenue: { $sum: "$amount_spent" } } }
        ]);

        const loyaltyRevenue = loyaltyRevenueAgg[0]?.revenue || 0;
        const loyaltyImpactPercentage = currentRevenue > 0 ? (loyaltyRevenue / currentRevenue) * 100 : 0;

        res.json({
            currentRevenue,
            lastRevenue,
            growthPercentage: Math.round(growthPercentage),
            loyaltyImpactPercentage: Math.round(loyaltyImpactPercentage),
            test: "reflected"
        });

    } catch (err: any) {
        console.error("Error fetching revenue reports:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// ------------------------------
// GET /api/reports/fast-moving?month=YYYY-MM
// ------------------------------
router.get('/fast-moving', async (req: Request, res: Response) => {
    try {
        const monthParam = req.query.month as string;
        let targetDate = new Date();
        if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
            const [year, month] = monthParam.split('-').map(Number);
            targetDate = new Date(year, month - 1, 1);
        }

        const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
        const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

        // ------------------------------
        // MongoDB aggregation for fast-moving items
        // ------------------------------
        const fastMovingAgg = await Visit.aggregate([
            { $match: { visit_date: { $gte: startOfMonth, $lte: endOfMonth } } },
            { $unwind: "$ordered_items" },
            {
                $group: {
                    _id: "$ordered_items.menu_item_id",
                    itemName: { $first: "$ordered_items.menu_item_name" },
                    totalQuantity: { $sum: "$ordered_items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$ordered_items.quantity", "$ordered_items.price"] } },
                    customers: { $addToSet: "$customer_id" }
                }
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: 10 }
        ]);

        // Fetch customer names for each item dynamically
        const results = await Promise.all(fastMovingAgg.map(async item => {
            const visitsForItem = await Visit.find({
                visit_date: { $gte: startOfMonth, $lte: endOfMonth },
                "ordered_items.menu_item_id": item._id
            }).populate('customer_id', 'username email');

            // Aggregate quantity and spending per customer
            const customerMap: { [key: string]: { customerName: string; quantity: number; totalSpent: number } } = {};
            visitsForItem.forEach(v => {
                const customerId = v.customer_id?._id.toString() || 'unknown';
                const customerName = v.customer_id?.username || 'Unknown';
                const orderedItem = v.ordered_items.find((oi: any) => oi.menu_item_id.toString() === item._id.toString());
                if (orderedItem) {
                    if (!customerMap[customerId]) customerMap[customerId] = { customerName, quantity: 0, totalSpent: 0 };
                    customerMap[customerId].quantity += orderedItem.quantity;
                    customerMap[customerId].totalSpent += orderedItem.quantity * orderedItem.price;
                }
            });

            const topCustomers = Object.values(customerMap)
                .sort((a, b) => b.quantity - a.quantity)
                .slice(0, 5); // Top 5 per item

            return {
                itemId: item._id,
                itemName: item.itemName,
                totalQuantity: item.totalQuantity,
                totalRevenue: Math.round(item.totalRevenue),
                topCustomers
            };
        }));

        const monthStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;

        res.json({ month: monthStr, fastMovingItems: results });

    } catch (err: any) {
        console.error("Error fetching fast-moving items:", err);
        res.status(500).json({ error: "Internal Server Error", details: err.message });
    }
});

// ------------------------------
// GET /api/reports/associations
// ------------------------------
router.get('/associations', async (req: Request, res: Response) => {
    try {
        // Fetch all visits with populated customer data
        const visits = await Visit.find().populate('customer_id', 'username').lean();

        // Prepare transactions for Apriori
        const transactions: Transaction[] = visits.map((v: any) => ({
            customer: v.customer_id?.username || 'Unknown',
            items: (v.ordered_items || []).map((item: any) => item.menu_item_name)
        }));

        // 1. Get Frequent Items (Min Support: 1 for now to show trends)
        const frequentItemsMap = getFrequentItems(transactions, 1);
        const topItems = Object.entries(frequentItemsMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5) // Top 5 items
            .map(([name]) => name);

        // 2. For each frequent item, get frequent customers
        const itemCustomerData = topItems.map(item => {
            const customersMap = getFrequentItemCustomers(transactions, item, 1);
            const topCustomers = Object.entries(customersMap)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3); // Top 3 customers per item

            return {
                item,
                customers: topCustomers.map(([name, count]) => ({ name, count }))
            };
        });

        // 3. Prepare data for Stacked Bar Chart
        // Labels: Item Names
        // Datasets: One dataset per unique user found in top associations
        const labels = topItems;
        const allAssociatedUsers = [...new Set(itemCustomerData.flatMap(d => d.customers.map(c => c.name)))];

        const datasets = allAssociatedUsers.map(username => {
            return {
                label: username,
                data: labels.map(itemName => {
                    const itemData = itemCustomerData.find(d => d.item === itemName);
                    const userMatch = itemData?.customers.find(c => c.name === username);
                    return userMatch ? userMatch.count : 0;
                })
            };
        });

        res.json({
            labels,
            datasets
        });

    } catch (err: any) {
        console.error("Error fetching association reports:", err);
        res.status(500).json({ error: "Internal Server Error", details: err.message });
    }
});

// ------------------------------
// GET /api/reports/loyalty-stats
// ------------------------------
router.get('/loyalty-stats', async (req: Request, res: Response) => {
    console.log("DEBUG: HIT /api/reports/loyalty-stats");
    try {
        const hotelId = req.query.hotelId as string;
        if (!hotelId) {
            return res.status(400).json({ error: "hotelId is required" });
        }

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // 1. Total Points Issued for this hotel
        const totalPointsAgg = await Visit.aggregate([
            { $match: { hotel_id: new mongoose.Types.ObjectId(hotelId) } },
            { $group: { _id: null, totalPoints: { $sum: "$points_earned" } } }
        ]);
        const totalPointsIssued = totalPointsAgg[0]?.totalPoints || 0;

        // 2. New Members This Month (Platform-wide as customers are global for now)
        const newMembersCount = await Customer.countDocuments({
            created_at: { $gte: startOfMonth }
        });

        res.json({
            totalPointsIssued,
            newMembersCount
        });

    } catch (err: any) {
        console.error("Error fetching loyalty stats:", err);
        res.status(500).json({ error: "Internal Server Error", details: err.message });
    }
});

export default router;