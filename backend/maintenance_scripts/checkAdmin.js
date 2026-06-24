const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const checkAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const email = 'vaishalisri3105@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log('User found:');
            console.log('Name:', user.name);
            console.log('Role:', user.role);
        } else {
            console.log('User NOT found');
        }
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

checkAdmin();
