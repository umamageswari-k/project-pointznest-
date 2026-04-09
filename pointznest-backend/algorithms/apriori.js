//
function getFrequentItems(transactions, minSupport) {
    const itemCount = {};

    // Count frequency of each item
    transactions.forEach(transaction => {
        transaction.forEach(item => {
            itemCount[item] = (itemCount[item] || 0) + 1;
        });
    });

    // Filter by minimum support
    const frequentItems = {};
    Object.keys(itemCount).forEach(item => {
        if (itemCount[item] >= minSupport) {
            frequentItems[item] = itemCount[item];
        }
    });

    return frequentItems;
}

// Find frequent customers
function getFrequentCustomers(transactions, minFrequency) {
    const customerCount = {};

    transactions.forEach(t => {
        customerCount[t.customer] = (customerCount[t.customer] || 0) + 1;
    });

    const frequentCustomers = {};
    Object.keys(customerCount).forEach(customer => {
        if (customerCount[customer] >= minFrequency) {
            frequentCustomers[customer] = customerCount[customer];
        }
    });

    return frequentCustomers;
}

module.exports = { getFrequentItems, getFrequentCustomers };