const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

const Admin = require('./backend/models/Admin');
const Provider = require('./backend/models/Provider');
const User = require('./backend/models/User');

const emails = ['rajeshwarir@saec.ac.in', 'womentrusthelp6778@gmail.com'];

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/scholarship-db');
        console.log('Connected to MongoDB');

        for (const email of emails) {
            console.log(`\nChecking email: ${email}`);

            const admin = await Admin.findOne({ email });
            const provider = await Provider.findOne({ email });
            const user = await User.findOne({ email });

            console.log(`  Admin: ${admin ? 'Found (ID: ' + admin._id + ', Role: ' + admin.role + ')' : 'Not Found'}`);
            console.log(`  Provider: ${provider ? 'Found (ID: ' + provider._id + ', Role: ' + (provider.role || 'MISSING') + ', isVerified: ' + provider.isVerified + ', isBlocked: ' + provider.isBlocked + ')' : 'Not Found'}`);
            console.log(`  User: ${user ? 'Found (ID: ' + user._id + ', Role: ' + user.role + ')' : 'Not Found'}`);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Error during diagnostic:', err);
        process.exit(1);
    }
}

check();
