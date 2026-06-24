const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config({ path: './.env' });

const resetUserPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'dharshanamoorthy27@gmail.com';
        const newPassword = '27-07-2010';

        console.log(`Resetting password for: ${email}`);

        const user = await User.findOne({ email });

        if (user) {
            user.password = newPassword;
            await user.save();
            console.log('Password successfully reset to: ' + newPassword);
        } else {
            console.log('User NOT found in User collection');
        }

        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

resetUserPassword();
