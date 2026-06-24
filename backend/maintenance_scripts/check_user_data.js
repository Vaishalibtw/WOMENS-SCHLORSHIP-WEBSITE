const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Application = require('./models/Application');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const user = await User.findOne({ _id: '698ea16cd5949faf518174d9' });
        if (!user) {
            console.log('User 698ea16cd5949faf518174d9 not found');
        } else {
            console.log(`Found user: ${user.name} (${user.email}), Role: ${user.role}`);

            const applications = await Application.find({ user: user._id });
            console.log(`Found ${applications.length} applications for this user.`);

            for (const app of applications) {
                console.log(`- App ID: ${app._id}, Status: ${app.status}, Scholarship: ${app.scholarship}`);
            }
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

check();
