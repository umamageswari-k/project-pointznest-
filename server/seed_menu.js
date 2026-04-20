
const mongoose = require('mongoose');

const hotelId = '69a420c8c5f0577050696662'; // Sam's Hotel ID from DB check

const menuItems = [
    // Starters
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Paneer Pepper Fry',
        description: 'Crispy paneer tossed with crushed black pepper and curry leaves.',
        price: 180,
        category: 'Starters',
        is_available: true
    },
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Gobi 65',
        description: 'Spicy and crunchy deep-fried cauliflower florets.',
        price: 120,
        category: 'Starters',
        is_available: true
    },
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Chicken 65',
        description: 'Classic spicy deep-fried chicken pieces.',
        price: 140,
        category: 'Starters',
        is_available: true
    },
    // Main Course
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Meals (South Indian Thali)',
        description: 'Authentic South Indian thali with rice, sambar, rasam, and sides.',
        price: 150,
        category: 'Main Course',
        is_available: true
    },
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Kothu Parotta',
        description: 'Shredded parotta stir-fried with eggs, spices, and salna.',
        price: 140,
        category: 'Main Course',
        is_available: true
    },
    // Desserts & Beverages
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Elaneer Payasam',
        description: 'Refreshing dessert made with tender coconut and milk.',
        price: 120,
        category: 'Desserts & Beverages',
        is_available: true
    },
    {
        hotel_id: new mongoose.Types.ObjectId(hotelId),
        name: 'Falooda',
        description: 'Rich dessert drink with vermicelli, basil seeds, and ice cream.',
        price: 130,
        category: 'Desserts & Beverages',
        is_available: true
    }
];

async function seedMenu() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/pointznest');
        console.log('Connected to MongoDB');

        const Menu = mongoose.connection.collection('menu');

        // Optional: Clear existing menu for this hotel to avoid duplicates if re-running
        // await Menu.deleteMany({ hotel_id: new mongoose.Types.ObjectId(hotelId) });

        const result = await Menu.insertMany(menuItems);
        console.log(`${result.insertedCount} menu items seeded successfully.`);

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error seeding menu:', err);
    }
}

seedMenu();
