# Database Collections Reorganization

## Overview
The database has been reorganized to use **three separate collections** instead of a single `users` collection with role filtering:

### New Collection Structure

```
📦 scholarship-finder (database)
├── 🔐 admins              → Admin accounts only
├── 🏢 providers           → Scholarship provider accounts
├── 👤 users               → Regular user/student accounts
├── 📋 applications        → Scholarship applications
├── 🎓 scholarships        → Scholarship listings
└── ⚙️  adminsettings      → Application settings
```

---

## 🔐 Collections Details

### 1. **admins** Collection
**Purpose**: Store administrator accounts with special permissions

**Key Fields**:
- `name`, `email`, `phone`, `password`
- `role`: Always "admin" (immutable)
- `permissions`: Object with granular permissions
  - `canManageUsers`
  - `canManageProviders`
  - `canManageScholarships`
  - `canManageApplications`
  - `canManageSettings`
- `profilePicture`
- `resetPasswordToken`, `resetPasswordExpire`
- `createdAt`, `lastLoginAt`

**Model**: `backend/models/Admin.js`

---

### 2. **providers** Collection
**Purpose**: Store scholarship provider organization accounts

**Key Fields**:
- `name`, `email`, `phone`, `password`
- `role`: Always "provider" (immutable)
- `organizationDetails`:
  - `organizationName`
  - `organizationType` (Government, NGO, Private, Educational Institution, Corporate, Other)
  - `registrationNumber`
  - `website`
  - `address` (street, city, district, state, country, pincode)
  - `contactPerson` (name, designation, email, phone)
- `myScholarships`: Array of scholarship IDs
- `isVerified`: Boolean
- `verificationDocuments`: Array
- `profilePicture`
- `createdAt`, `lastLoginAt`

**Model**: `backend/models/Provider.js`

---

### 3. **users** Collection
**Purpose**: Store regular user/student accounts (scholarship seekers)

**Key Fields**:
- `name`, `email`, `phone`, `password`
- `role`: Always "user" (immutable)
- `profile`:
  - Personal details (dateOfBirth, gender, address)
  - Education details (college, course, year, GPA)
  - Family details (father/mother name, occupation, income, siblings)
  - Bank details (for scholarship disbursement)
  - Disability status
  - Documents
  - Others category (differently abled, ex-serviceman)
- `savedScholarships`: Array of scholarship IDs
- `profilePicture`
- `createdAt`

**Model**: `backend/models/User.js`

---

## 🔄 Migration Process

### Step 1: Run the Migration Script
The migration script moves existing data from the old `users` collection to the new separate collections.

```bash
cd backend
node migrateUserCollections.js
```

**What it does**:
1. ✓ Connects to MongoDB
2. ✓ Reads all accounts from the old `users` collection
3. ✓ Creates accounts in appropriate new collections based on `role`
4. ✓ Preserves all existing data (passwords remain hashed)
5. ✓ Maintains document IDs (no broken references)
6. ✓ Provides detailed migration report

### Step 2: Verify the Migration
After running the migration:

1. **Check MongoDB Compass**:
   - You should see three new collections: `admins`, `providers`, `users`
   - Verify the document counts match the old `users` collection

2. **Test Login**:
   - Test admin login
   - Test provider login
   - Test user login

3. **Check Data Integrity**:
   - Ensure all user profiles are intact
   - Verify scholarship applications still link correctly
   - Check that saved scholarships are preserved

### Step 3: Backup Old Data (Optional)
Once you've verified everything works:

**Option 1**: Rename the old collection
- In MongoDB Compass, rename `users` → `users_backup`

**Option 2**: Export and delete
```bash
# Export backup
mongodump --collection=users --db=scholarship-finder --out=./backup

# Delete old collection (only after thorough testing!)
# mongo scholarship-finder --eval "db.users.drop()"
```

---

## 🔧 Code Changes Made

### New Models Created
1. ✅ `backend/models/Admin.js` - Admin model with permissions
2. ✅ `backend/models/Provider.js` - Provider model with organization details
3. ✅ `backend/models/User.js` - Updated to be user-only (removed role enum)

### Controllers Updated
1. ✅ `backend/controllers/authController.js`
   - Now searches across all three collections for login
   - Routes registration to correct collection based on role
   - Prevents public admin registration

2. ✅ `backend/controllers/adminController.js`
   - Updated to query separate collections
   - Added `getAdmins()` endpoint
   - `createAdmin()` now uses Admin model

### Middleware Updated
1. ✅ `backend/middleware/auth.js`
   - `protect()` middleware now searches correct collection based on JWT role

### Routes Updated
1. ✅ `backend/routes/admin.js`
   - Added `GET /api/admin/admins` endpoint

---

## 📡 API Endpoints

### Authentication (works automatically with new structure)
- `POST /api/auth/register` - Register user or provider
- `POST /api/auth/login` - Login (searches all collections)
- `GET /api/auth/me` - Get current account
- `POST /api/auth/forgotpassword` - Request password reset
- `PUT /api/auth/resetpassword/:token` - Reset password

### Admin Endpoints
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/providers` - Get all providers
- `GET /api/admin/admins` - Get all admins (NEW)
- `GET /api/admin/settings` - Get settings
- `PUT /api/admin/settings` - Update settings
- `POST /api/admin/create` - Create new admin

---

## 🔑 Login Flow

### For Users/Providers
No changes needed in the frontend! The login works the same way:

```javascript
POST /api/auth/login
{
  "contact": "user@example.com",  // or phone number
  "password": "password123"
}
```

The backend automatically:
1. Searches in `admins` collection
2. If not found, searches in `providers` collection
3. If not found, searches in `users` collection
4. Returns JWT token with correct role

### For Admins (with role hint)
You can optionally provide a role hint for faster lookup:

```javascript
POST /api/auth/login
{
  "contact": "admin@example.com",
  "password": "adminpass",
  "role": "admin"  // Optional: speeds up search
}
```

---

## ✅ Benefits of Separate Collections

1. **Better Data Organization**
   - Each collection has fields specific to that role
   - Clearer data models
   - Easier to understand and maintain

2. **Improved Performance**
   - No need for role filtering on every query
   - Smaller collection sizes mean faster queries
   - Better indexing possibilities

3. **Enhanced Security**
   - Admins can't accidentally be created through public registration
   - Role is immutable (can't change user to admin)
   - Better permission control

4. **Scalability**
   - Each collection can be optimized independently
   - Easier to add role-specific features
   - Better database design for future growth

---

## 🎯 Admin Settings Management

Admin settings remain in the separate `adminsettings` collection and work independently:

```javascript
// Get settings (public)
GET /api/admin/settings

// Update settings (admin only)
PUT /api/admin/settings
{
  "marqueeText": "Welcome message...",
  "displayFields": {
    "email": true,
    "phone": true,
    "role": true
  },
  "announcements": ["Announcement 1", "Announcement 2"]
}
```

---

## 🚨 Important Notes

### DO NOT:
- ❌ Delete the old `users` collection until fully tested
- ❌ Run the migration script multiple times (it checks for duplicates, but still)
- ❌ Manually modify the `role` field (it's immutable)

### DO:
- ✅ Test all login flows after migration
- ✅ Verify data integrity in MongoDB Compass
- ✅ Keep backups before making changes
- ✅ Test scholarship applications and user profiles
- ✅ Check that Socket.IO events still work

---

## 📞 Support

If you encounter issues:

1. **Check Migration Logs**: The script provides detailed output
2. **Verify MongoDB Connection**: Ensure `.env` has correct `MONGO_URI`
3. **Check Console**: Look for error messages in terminal
4. **Rollback**: You can restore from the old `users` collection if needed

---

## 🔄 Future Enhancements

Possible improvements with this new structure:

1. **Provider Verification System**
   - Add verification workflow for new providers
   - Verify organization documents

2. **Admin Role Hierarchy**
   - Super admin vs. regular admin
   - Different permission levels

3. **User Profiles**
   - More detailed educational history
   - Achievement tracking
   - Scholarship recommendation system

4. **Analytics**
   - Separate analytics per collection
   - Provider performance metrics
   - User engagement tracking

---

**Date**: 2026-02-08  
**Version**: 1.0  
**Status**: ✅ Ready for Migration
