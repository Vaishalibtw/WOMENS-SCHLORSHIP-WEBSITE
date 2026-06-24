/**
 * Fix Collection References Script
 * 
 * This script updates the 'scholarships' and 'applications' collections to use 
 * capitalized role names for refPath fields (Provider, Admin, User).
 */

const mongoose = require('mongoose');
require('dotenv').config();

const fixRefs = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship-finder');
        console.log('✓ Connected to MongoDB');

        const db = mongoose.connection.db;
        const scholarshipsCollection = db.collection('scholarships');
        const applicationsCollection = db.collection('applications');

        console.log('\n🔄 Updating scholarships collection...');

        // Update 'provider' to 'Provider'
        const s1 = await scholarshipsCollection.updateMany(
            { providerRole: 'provider' },
            { $set: { providerRole: 'Provider' } }
        );
        console.log(`   - Capitalized 'provider' -> 'Provider' in ${s1.modifiedCount} scholarships`);

        // Update 'admin' to 'Admin'
        const s2 = await scholarshipsCollection.updateMany(
            { providerRole: 'admin' },
            { $set: { providerRole: 'Admin' } }
        );
        console.log(`   - Capitalized 'admin' -> 'Admin' in ${s2.modifiedCount} scholarships`);

        // Handle cases where role might be missing (default to Provider)
        const s3 = await scholarshipsCollection.updateMany(
            { providerRole: { $exists: false } },
            { $set: { providerRole: 'Provider' } }
        );
        console.log(`   - Set default 'Provider' role in ${s3.modifiedCount} scholarships`);

        console.log('\n🔄 Updating applications collection nodes...');

        // Fetch all applications that have notes
        const appsWithNotes = await applicationsCollection.find({
            'notes.0': { $exists: true }
        }).toArray();

        let updatedApps = 0;
        for (const app of appsWithNotes) {
            let modified = false;
            const updatedNotes = app.notes.map(note => {
                if (!note.addedByRole) {
                    note.addedByRole = 'User'; // Default
                    modified = true;
                } else if (note.addedByRole === 'user') {
                    note.addedByRole = 'User';
                    modified = true;
                } else if (note.addedByRole === 'provider') {
                    note.addedByRole = 'Provider';
                    modified = true;
                } else if (note.addedByRole === 'admin') {
                    note.addedByRole = 'Admin';
                    modified = true;
                }
                return note;
            });

            if (modified) {
                await applicationsCollection.updateOne(
                    { _id: app._id },
                    { $set: { notes: updatedNotes } }
                );
                updatedApps++;
            }
        }
        console.log(`   - Fixed notes roles in ${updatedApps} applications`);

        console.log('\n✅ Data repair completed successfully!');

    } catch (error) {
        console.error('❌ Ref fix failed:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed.');
    }
};

fixRefs();
