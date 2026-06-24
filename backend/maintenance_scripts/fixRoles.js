const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const fixRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        // Update 9962517795 to admin
        const user1 = await User.findOneAndUpdate(
            { phone: '9962517795' },
            { role: 'admin' },
            { new: true }
        );
        if (user1) console.log('Updated 9962517795 to:', user1.role);

        // Update vaishalisri3105@gmail.com to admin
        /*
        const user2 = await User.findOneAndUpdate(
            { email: 'vaishalisri3105@gmail.com' },
            { role: 'admin' },
            { new: true }
        );
        if (user2) console.log('Updated vaishalisri3105@gmail.com to:', user2.role);
        */

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

fixRoles();
