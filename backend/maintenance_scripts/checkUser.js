const mongoose = require('mongoose');
const User = require('./models/User');
const Provider = require('./models/Provider');
const Admin = require('./models/Admin');
require('dotenv').config();

const checkUserExists = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        const email = 'vaishalisri3105@gmail.com';

        console.log(`Checking for ${email}...`);

        const user = await User.findOne({ email });
        const provider = await Provider.findOne({ email });
        const admin = await Admin.findOne({ email });

        if (admin) console.log('✅ Found in ADMINS collection');
        else if (provider) console.log('✅ Found in PROVIDERS collection');
        else if (user) console.log('✅ Found in USERS collection');
        else console.log('❌ NOT FOUND in any collection. Please register first or use a different email.');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkUserExists();
