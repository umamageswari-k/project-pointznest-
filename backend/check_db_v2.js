
const mongoose = require('mongoose');

async function checkData() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/pointznest');
        console.log('Connected to MongoDB');

        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        const Menu = mongoose.connection.collection('menu');
        const Visit = mongoose.connection.collection('visits');

        const menus = await Menu.find().limit(5).toArray();
        console.log('--- Menu Items (first 5) ---');
        console.log(JSON.stringify(menus, null, 2));

        const visits = await Visit.find().limit(5).toArray();
        console.log('--- Visits (first 5) ---');
        console.log(JSON.stringify(visits, null, 2));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

checkData();
