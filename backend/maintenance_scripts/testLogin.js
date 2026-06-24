const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const testLogin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const contact = 'vaishalisri3105@gmail.com';
        const password = 'Vaishali@2003';

        const user = await User.findOne({
            $or: [{ email: contact.toLowerCase() }, { phone: contact }]
        }).select('+password');

        if (!user) {
            console.log('User not found');
            return;
        }

        const isMatch = await user.matchPassword(password);
        console.log('Password match:', isMatch);

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

testLogin();
