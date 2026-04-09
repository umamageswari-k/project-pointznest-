/**
 * Simple Apriori-inspired utility to find frequent items and their frequent customers.
 */

export interface Transaction {
    customer: string; // Customer Name or ID
    items: string[];  // List of Item Names or IDs
}

export function getFrequentItems(transactions: Transaction[], minSupport: number) {
    const itemCount: Record<string, number> = {};

    transactions.forEach(transaction => {
        transaction.items.forEach(item => {
            itemCount[item] = (itemCount[item] || 0) + 1;
        });
    });

    const frequentItems: Record<string, number> = {};
    Object.keys(itemCount).forEach(item => {
        if (itemCount[item] >= minSupport) {
            frequentItems[item] = itemCount[item];
        }
    });

    return frequentItems;
}

/**
 * Finds which customers frequently purchase a specific item.
 */
export function getFrequentItemCustomers(transactions: Transaction[], item: string, minFrequency: number) {
    const customerCount: Record<string, number> = {};

    transactions.forEach(t => {
        if (t.items.includes(item)) {
            customerCount[t.customer] = (customerCount[t.customer] || 0) + 1;
        }
    });

    const frequentCustomers: Record<string, number> = {};
    Object.keys(customerCount).forEach(customer => {
        if (customerCount[customer] >= minFrequency) {
            frequentCustomers[customer] = customerCount[customer];
        }
    });

    return frequentCustomers;
}
