# Women Scholarship Website - Testing & Workflow Guide

This guide outlines the core functional modules of the website and provides a structured approach for testing each feature to ensure a stable and error-free user experience.

## 1. Authentication & Role Management
The system supports three distinct roles: **User (Student)**, **Provider**, and **Admin**.

| Feature | Test Case | Success Criteria |
|---------|-----------|------------------|
| Registration | Create new User and Provider accounts | Accounts created, redirected to login/dashboard |
| Login | Log in with valid credentials for each role | Correct role identify, token stored in localStorage |
| Session Persistence | Refresh page while logged in | User remains logged in (AuthContext fetches /me) |
| Logout | Click logout button | Token cleared, redirected to home |
| Admin Access | Test Navbar icon limits for Admin | Only Home, Dashboard, and Profile are visible |

## 2. Scholarship Lifecycle
### Provider Flow
1. **Create Scholarship**: Posting a new scholarship (requires verification).
2. **Management**: Editing/Deleting active scholarships.
3. **Application Review**: Viewing submitted applications and changing status.

### User Flow
1. **Discovery**: Searching by title, category, or amount.
2. **Application**: Filling the multi-step form and uploading documents.
3. **Tracking**: Monitoring status (Shortlisted, Awarded, Rejected) in Dashboard.

## 3. Support & Query System (Real-time)
The messaging system uses **Socket.io** for real-time updates.

| Test Step | Expected Result |
|-----------|-----------------|
| User sends query to Admin | Admin sees new query notification instantly |
| Admin replies to User | User sees reply bubble pulse with new message |
| Case Sensitivity | Filtering by 'User' vs 'user' | Both should display correctly in lists |
| Premium UI | Chat bubble styling | Sender bubbles should use the Purple Gradient |

## 4. Dashboard Statistics
Verify the following labels and calculations:
* **User Dashboard**: "Approved Scholarships" count matches 'awarded' status apps.
* **Provider Dashboard**: "Total Disbursed" sums the amount of all 'awarded' scholarships.
* **Admin Dashboard**: Global platform stats (Total Users, Active Programs) update on new registrations/posts.

## 5. Environment & API URLs
Ensure the following configuration in `backend/.env` matches your setup:
* `PORT=5000` (Backend)
* `CLIENT_URL=http://localhost:3001` (Corrected from 3000 to match your current frontend port)
* `MONGODB_URI`: Local or cloud database connection string.

## 6. Troubleshooting Common Issues
* **401 Unauthorized**: Usually means the JWT token expired. Log out and log back in.
* **403 Forbidden**: Occurs when a Student tries to post a scholarship or a Pending Provider tries to post/view apps.
* **Zero Data for Providers**: Ensure the Provider account is marked as `isVerified: true` in the Admin Dashboard.
* **Documents not loading**: Check if the `uploads` folder exists in the `backend` directory.

---
*Created by Antigravity AI*
