
const mongoose = require('mongoose');
const { Schema } = mongoose;

async function checkData() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/pointznest');
        console.log('Connected to MongoDB');

        const Menu = mongoose.models.Menu || mongoose.model('Menu', new Schema({}, { strict: false, collection: 'menu' }));
        const Visit = mongoose.models.Visit || mongoose.model('Visit', new Schema({}, { strict: false, collection: 'visits' }));
        const Hotel = mongoose.models.Hotel || mongoose.model('Hotel', new Schema({}, { strict: false, collection: 'hotels' }));

        const menus = await Menu.find().limit(5);
        console.log('--- Menu Items (first 5) ---');
        console.log(JSON.stringify(menus, null, 2));

        const visits = await Visit.find().limit(5);
        console.log('--- Visits (first 5) ---');
        console.log(JSON.stringify(visits, null, 2));

        const hotels = await Hotel.find().limit(5);
        console.log('--- Hotels (first 5) ---');
        console.log(JSON.stringify(hotels, null, 2));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

checkData();
