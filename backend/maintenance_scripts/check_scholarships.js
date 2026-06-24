const mongoose = require('mongoose');
require('dotenv').config();

const Scholarship = require('./models/Scholarship');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('Connected to MongoDB');

        const scholarships = await Scholarship.find({});
        console.log(`COUNT: ${scholarships.length}`);
        for (const s of scholarships) {
            console.log(`S: ${s.title} | D: ${s.deadline.toISOString().split('T')[0]}`);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

check();
