/**
 * Migration Script: Separate User Collections
 * 
 * This script migrates data from the single 'users' collection into three separate collections:
 * - users: for regular users (scholarship seekers)
 * - providers: for scholarship providers
 * - admins: for admin accounts
 * 
 * Run this script ONCE to migrate your existing data.
 * 
 * Usage: node migrateUserCollections.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const migrateData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
        console.log('✓ Connected to MongoDB');

        const db = mongoose.connection.db;

        // Get the collections
        const usersCollection = db.collection('users');
        const adminsCollection = db.collection('admins');
        const providersCollection = db.collection('providers');

        // Get counts before migration
        const totalExistingUsers = await usersCollection.countDocuments();
        console.log(`\n📊 Found ${totalExistingUsers} total accounts in 'users' collection`);

        // Count by role
        const adminCount = await usersCollection.countDocuments({ role: 'admin' });
        const providerCount = await usersCollection.countDocuments({ role: 'provider' });
        const userCount = await usersCollection.countDocuments({ role: 'user' });
        const noRoleCount = await usersCollection.countDocuments({ role: { $exists: false } });

        console.log(`   - Admins: ${adminCount}`);
        console.log(`   - Providers: ${providerCount}`);
        console.log(`   - Users: ${userCount}`);
        console.log(`   - No role: ${noRoleCount}`);
        console.log('');

        // Fetch all existing users
        const allAccounts = await usersCollection.find().toArray();

        let migratedAdmins = 0;
        let migratedProviders = 0;
        let migratedUsers = 0;
        let errors = [];

        // Process each account
        for (const account of allAccounts) {
            try {
                const role = account.role || 'user'; // Default to user if no role

                switch (role) {
                    case 'admin':
                        // Check if admin already exists in new collection
                        const existingAdmin = await adminsCollection.findOne({ _id: account._id });
                        if (!existingAdmin) {
                            await adminsCollection.insertOne({
                                _id: account._id,
                                name: account.name,
                                email: account.email,
                                phone: account.phone,
                                password: account.password, // Already hashed
                                role: 'admin',
                                profilePicture: account.profilePicture || 'default-avatar.png',
                                resetPasswordToken: account.resetPasswordToken,
                                resetPasswordExpire: account.resetPasswordExpire,
                                createdAt: account.createdAt || new Date(),
                                lastLoginAt: account.lastLoginAt,
                                permissions: {
                                    canManageUsers: true,
                                    canManageProviders: true,
                                    canManageScholarships: true,
                                    canManageApplications: true,
                                    canManageSettings: true
                                }
                            });
                            migratedAdmins++;
                            console.log(`✓ Migrated admin: ${account.email || account.phone}`);
                        } else {
                            console.log(`⊘ Admin already exists: ${account.email || account.phone}`);
                        }
                        break;

                    case 'provider':
                        const existingProvider = await providersCollection.findOne({ _id: account._id });
                        if (!existingProvider) {
                            await providersCollection.insertOne({
                                _id: account._id,
                                name: account.name,
                                email: account.email,
                                phone: account.phone,
                                password: account.password, // Already hashed
                                role: 'provider',
                                profilePicture: account.profilePicture || 'default-avatar.png',
                                resetPasswordToken: account.resetPasswordToken,
                                resetPasswordExpire: account.resetPasswordExpire,
                                createdAt: account.createdAt || new Date(),
                                lastLoginAt: account.lastLoginAt,
                                organizationDetails: account.profile ? {
                                    organizationName: account.profile.college,
                                    address: account.profile.address
                                } : {},
                                myScholarships: [],
                                isVerified: false,
                                verificationDocuments: []
                            });
                            migratedProviders++;
                            console.log(`✓ Migrated provider: ${account.email || account.phone}`);
                        } else {
                            console.log(`⊘ Provider already exists: ${account.email || account.phone}`);
                        }
                        break;

                    case 'user':
                    default:
                        // For users, we'll update the existing document to ensure role is set correctly
                        await usersCollection.updateOne(
                            { _id: account._id },
                            {
                                $set: {
                                    role: 'user'
                                }
                            }
                        );
                        migratedUsers++;
                        console.log(`✓ Updated user: ${account.email || account.phone}`);
                        break;
                }
            } catch (error) {
                errors.push({
                    account: account.email || account.phone || account._id.toString(),
                    error: error.message
                });
                console.error(`✗ Error migrating ${account.email || account.phone}: ${error.message}`);
            }
        }

        // Now remove admin and provider accounts from the users collection
        console.log('\n🗑️  Removing admins and providers from users collection...');
        const deleteResult = await usersCollection.deleteMany({
            role: { $in: ['admin', 'provider'] }
        });
        console.log(`✓ Removed ${deleteResult.deletedCount} admin/provider accounts from users collection`);

        // Summary
        console.log('\n' + '='.repeat(60));
        console.log('📈 MIGRATION SUMMARY');
        console.log('='.repeat(60));
        console.log(`✓ Migrated Admins:    ${migratedAdmins}/${adminCount}`);
        console.log(`✓ Migrated Providers: ${migratedProviders}/${providerCount}`);
        console.log(`✓ Updated Users:      ${migratedUsers}/${userCount + noRoleCount}`);
        console.log(`✗ Errors:             ${errors.length}`);
        console.log('='.repeat(60));

        if (errors.length > 0) {
            console.log('\n⚠️  ERRORS:');
            errors.forEach(err => {
                console.log(`   - ${err.account}: ${err.error}`);
            });
        }

        // Verify new collections
        const newAdminCount = await adminsCollection.countDocuments();
        const newProviderCount = await providersCollection.countDocuments();
        const newUserCount = await usersCollection.countDocuments();

        console.log('\n📊 NEW COLLECTION COUNTS:');
        console.log(`   - admins collection:    ${newAdminCount}`);
        console.log(`   - providers collection: ${newProviderCount}`);
        console.log(`   - users collection:     ${newUserCount}`);

        console.log('\n✅ Migration completed successfully!');
        console.log('\n⚠️  IMPORTANT NEXT STEPS:');
        console.log('1. Verify the data in each new collection in MongoDB Compass');
        console.log('2. Test login for admin, provider, and user accounts');
        console.log('3. Restart your backend server to use the new structure');
        console.log('4. The old user/provider/admin data has been moved to separate collections');
        console.log('');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        console.error(error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed.');
    }
};

// Run migration
migrateData();
