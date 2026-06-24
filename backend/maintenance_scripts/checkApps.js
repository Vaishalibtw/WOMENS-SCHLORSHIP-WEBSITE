const mongoose = require('mongoose');
const Application = require('./models/Application');
require('dotenv').config();

const checkApps = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        const apps = await Application.find({}).populate('user scholarship');
        console.log('Total applications in DB:', apps.length);
        apps.forEach(app => {
            console.log(`User: ${app.user?.email}, Scholarship: ${app.scholarship?.title}, Status: ${app.status}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
checkApps();
