const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./backend/models/User');
const Provider = require('./backend/models/Provider');
const Admin = require('./backend/models/Admin');

dotenv.config({ path: './backend/.env' });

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
            console.log('User found in User collection:');
            console.log(JSON.stringify(user, null, 2));
        } else {
            console.log('User NOT found in User collection');
        }

        if (provider) {
            console.log('User found in Provider collection:');
            console.log(JSON.stringify(provider, null, 2));
        } else {
            console.log('User NOT found in Provider collection');
        }

        if (admin) {
            console.log('User found in Admin collection:');
            console.log(JSON.stringify(admin, null, 2));
        } else {
            console.log('User NOT found in Admin collection');
        }

        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUser();
