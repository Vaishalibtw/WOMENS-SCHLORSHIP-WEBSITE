const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

const User = require('./backend/models/User');
const Provider = require('./backend/models/Provider');
const Admin = require('./backend/models/Admin');

async function checkDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const admins = await Admin.find({});
        console.log('--- Admins ---');
        admins.forEach(a => console.log(`ID: ${a._id}, Name: ${a.name}, Email: ${a.email}, Role: ${a.role}`));

        const providers = await Provider.find({});
        console.log('--- Providers ---');
        providers.forEach(p => console.log(`ID: ${p._id}, Name: ${p.name}, Email: ${p.email}, Role: ${p.role}`));

        const users = await User.find({});
        console.log('--- Users ---');
        users.forEach(u => console.log(`ID: ${u._id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`));

        await mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkDatabase();
