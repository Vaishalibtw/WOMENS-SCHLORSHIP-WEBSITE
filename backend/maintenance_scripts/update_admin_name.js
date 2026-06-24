const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Admin = require('./models/Admin');

async function updateAdminName() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const result = await Admin.updateMany(
            {}, // Update all admins (Admin model is filtered by role anyway if we want)
            { $set: { name: 'YUVARANI' } }
        );

        console.log(`Updated ${result.modifiedCount} admin accounts.`);

        const admins = await Admin.find({});
        console.log('Current Admins:');
        admins.forEach(a => console.log(`- ${a.name} (${a.email})`));

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

updateAdminName();
