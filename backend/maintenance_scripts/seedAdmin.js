const mongoose = require('mongoose');
const Admin = require('./models/Admin');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');

        // Check if admin already exists
        const adminExists = await Admin.findOne({ email: 'admin@website.com' });
        if (adminExists) {
            console.log('Admin already exists in Admin collection');
            process.exit(0);
        }

        const admin = await Admin.create({
            name: 'Admin User',
            email: 'admin@website.com',
            password: 'adminpassword123',
            permissions: {
                canManageUsers: true,
                canManageProviders: true,
                canManageScholarships: true,
                canManageApplications: true,
                canManageSettings: true
            }
        });

        console.log('Admin user created successfully in Admin collection');
        console.log('Email: admin@website.com');
        console.log('Password: adminpassword123');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding admin:', err);
        process.exit(1);
    }
};

seedAdmin();
