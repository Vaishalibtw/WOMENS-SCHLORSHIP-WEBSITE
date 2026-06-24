const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const fs = require('fs');

const dumpUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        const users = await User.find({ role: 'admin' }, 'name email phone role');
        fs.writeFileSync('admin_users.json', JSON.stringify(users, null, 2));
        console.log('Admin users written to admin_users.json');
        process.exit(0);
    } catch (err) {
        console.error('Error dumping users:', err);
        process.exit(1);
    }
};

dumpUsers();
