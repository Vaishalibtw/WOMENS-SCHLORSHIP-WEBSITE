const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Application = require('./models/Application');

async function check() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
    const apps = await Application.find({}).populate('user', 'name');
    for (const app of apps) {
        console.log(`App User ID: ${app.user?._id || app.user}, Name: ${app.user?.name || 'Unknown'}`);
    }
    const users = await User.find({});
    console.log(`Total Users: ${users.length}`);
    for (const u of users) {
        console.log(`User: ${u.name} | ID: ${u._id}`);
    }
    mongoose.connection.close();
}
check();
