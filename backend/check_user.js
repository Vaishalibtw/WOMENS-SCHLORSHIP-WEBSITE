const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Provider = require('./models/Provider');
const Admin = require('./models/Admin');

dotenv.config({ path: './.env' });

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'dharshanamoorthy27@gmail.com';

        console.log(`Searching for user with email: ${email}`);

        const user = await User.findOne({ email }).select('+password');
        const provider = await Provider.findOne({ email }).select('+password');
        const admin = await Admin.findOne({ email }).select('+password');

        if (user) {
            console.log('USER_FOUND_IN_USER_COLLECTION');
            console.log('Email:', user.email);
            console.log('Role:', user.role);
            console.log('Is Blocked:', !!user.isBlocked);
            console.log('Password Present:', !!user.password);
        } else {
            console.log('USER_NOT_FOUND_IN_USER_COLLECTION');
        }

        if (provider) {
            console.log('USER_FOUND_IN_PROVIDER_COLLECTION');
            console.log('Email:', provider.email);
            console.log('Role:', provider.role);
        } else {
            console.log('USER_NOT_FOUND_IN_PROVIDER_COLLECTION');
        }

        if (admin) {
            console.log('USER_FOUND_IN_ADMIN_COLLECTION');
            console.log('Email:', admin.email);
            console.log('Role:', admin.role);
        } else {
            console.log('USER_NOT_FOUND_IN_ADMIN_COLLECTION');
        }
        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUser();
