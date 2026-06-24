const mongoose = require('mongoose');
const Scholarship = require('./models/Scholarship');
require('dotenv').config();

const checkSch = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        const schs = await Scholarship.find({});
        console.log('Total scholarships in DB:', schs.length);
        schs.forEach(s => {
            console.log(`Title: ${s.title}, Provider: ${s.provider}, Status: ${s.status}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
checkSch();
