const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function checkUserDocs() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        const user = await User.findOne({ email: 'stu_val_101@test.com' });
        if (user) {
            console.log('User found:', user.name);
            console.log('Document count:', user.profile?.documents?.length || 0);
            console.log('Documents:', JSON.stringify(user.profile?.documents, null, 2));
        } else {
            console.log('User not found');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

checkUserDocs();
