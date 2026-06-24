const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Provider = require('../models/Provider');
const Admin = require('../models/Admin');

dotenv.config({ path: '../.env' });

const listAllAccounts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const users = await User.find({}, 'email role name');
        console.log(`Users: ${users.length}`);

        const providers = await Provider.find({}, 'email role name isVerified');
        console.log(`Providers: ${providers.length}`);
        console.log(JSON.stringify(providers, null, 2));

        const admins = await Admin.find({}, 'email role name');
        console.log(`Admins: ${admins.length}`);
        console.log(JSON.stringify(admins, null, 2));

        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

listAllAccounts();
