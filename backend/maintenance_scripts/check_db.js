const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Try to load .env from current or parent directory
const envPath = fs.existsSync('.env') ? '.env' : path.join(__dirname, 'backend', '.env');
require('dotenv').config({ path: envPath });

const User = require('./models/User');
const Provider = require('./models/Provider');
const Admin = require('./models/Admin');

async function checkDatabase() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder';
        console.log(`Connecting to ${mongoUri}`);
        await mongoose.connect(mongoUri);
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
