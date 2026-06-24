const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const users = await User.find({ name: /Vaishali/i });
        console.log(`Found ${users.length} users with name like Vaishali:`);
        for (const u of users) {
            console.log(`- ID: ${u._id}, Email: ${u.email}, Name: ${u.name}`);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

check();
