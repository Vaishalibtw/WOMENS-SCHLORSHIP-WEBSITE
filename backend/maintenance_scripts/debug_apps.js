const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Application = require('./models/Application');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const apps = await Application.find({});
        console.log(`TOTAL_APPS: ${apps.length}`);
        for (const app of apps) {
            console.log(`App: ${app._id} | UserID: ${app.user} | UserModel: ${app.userModel}`);
        }

        const user = await User.findById('698ea16cd5949faf518174d9');
        if (user) {
            console.log(`TARGET_USER: ${user.name} | Role: ${user.role}`);
        } else {
            console.log('TARGET_USER NOT FOUND');
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}
check();
