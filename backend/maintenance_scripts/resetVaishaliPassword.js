const mongoose = require('mongoose');
const User = require('./models/User');
const Provider = require('./models/Provider');
const Admin = require('./models/Admin');
require('dotenv').config();

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const email = 'vaishalisri3105@gmail.com';
        const newPassword = 'Vaishali@2003';

        let account = null;
        let modelUsed = '';

        // Check all collections
        const user = await User.findOne({ email });
        const provider = await Provider.findOne({ email });
        const admin = await Admin.findOne({ email });

        if (admin) {
            account = admin;
            modelUsed = 'Admin';
        } else if (provider) {
            account = provider;
            modelUsed = 'Provider';
        } else if (user) {
            account = user;
            modelUsed = 'User';
        }

        if (account) {
            console.log(`User found in ${modelUsed} collection, updating password...`);
            account.password = newPassword;
            await account.save();
            console.log('Password updated successfully for', email);
        } else {
            console.log('User not found in any collection');
        }
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

resetPassword();
