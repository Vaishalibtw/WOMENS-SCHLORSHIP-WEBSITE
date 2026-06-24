const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const debugUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const email = 'vaishalisri3105@gmail.com';
        const user = await User.findOne({ email }).select('+password');

        if (user) {
            console.log('User found:');
            console.log('Email:', user.email);
            console.log('Role:', user.role);
            console.log('Has password:', !!user.password);

            // Test password if we knew it, but we don't.
            // Let's just update it to what they seem to want if we can't solve it.
            // Actually, let's just dump the info first.
        } else {
            console.log('User not found');
            // Check for gamil typo
            const userTypo = await User.findOne({ email: 'vaishalisri3105@gamil.com' });
            if (userTypo) {
                console.log('Found user with typo email: vaishalisri3105@gamil.com');
            }
        }
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

debugUser();
