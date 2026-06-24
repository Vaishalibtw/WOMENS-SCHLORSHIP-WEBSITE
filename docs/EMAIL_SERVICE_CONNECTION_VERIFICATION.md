# 🔍 Email Service Connection Verification Guide

## Complete Step-by-Step Checklist to Verify Email Service

This guide will help you verify that EmailJS is properly connected to your Women Scholarship Finder application.

---

## 📋 Part 1: Pre-Flight Checklist

### ✅ Check 1: Backend Server Running
```bash
# In Terminal 1
cd backend
npm start

# You should see:
# ✅ "Server running on port 5000"
# ✅ "MongoDB Connected"
```

**Status:** 
- [ ] Backend is running
- [ ] No errors in backend console

---

### ✅ Check 2: Frontend Server Running
```bash
# In Terminal 2
cd frontend
npm run dev

# You should see:
# ✅ "Compiled successfully"
# ✅ "webpack compiled"
```

**Status:**
- [ ] Frontend is running
- [ ] No errors in frontend console
- [ ] Can access: http://localhost:3000

---

### ✅ Check 3: EmailJS Library Installed
```bash
cd frontend
npm list @emailjs/browser

# You should see:
# @emailjs/browser@x.x.x
```

**Status:**
- [ ] @emailjs/browser is installed

---

## 📋 Part 2: EmailJS Dashboard Verification

### ✅ Check 4: EmailJS Account Active

1. **Go to:** https://dashboard.emailjs.com/
2. **Login** with your credentials
3. **Verify account status:**
   - [ ] Account is active (not expired)
   - [ ] Not showing any warnings
   - [ ] Dashboard loads properly

---

### ✅ Check 5: Email Service Connected

1. **In EmailJS Dashboard**, click **"Email Services"**
2. **Find service:** `service_qgtd9ts`
3. **Verify:**
   - [ ] Service exists
   - [ ] Service shows **green/active** status
   - [ ] Service is connected to your email provider (Gmail, etc.)
   - [ ] No connection errors shown

4. **If service shows error:**
   - Click on the service
   - Click "Reconnect" or "Test Connection"
   - Follow prompts to re-authorize

---

### ✅ Check 6: Email Template Exists

1. **In EmailJS Dashboard**, click **"Email Templates"**
2. **Find template:** `template_xm7eo8h`
3. **Verify:**
   - [ ] Template exists
   - [ ] Template is not deleted
   - [ ] Template is published/active

---

### ✅ Check 7: Template "To" Field Configured

1. **Open template:** `template_xm7eo8h`
2. **Look at settings section** (usually at top)
3. **Find "To email" field**
4. **Verify it contains:** `{{user_email}}`

**Expected:**
```
To email: {{user_email}}
```

**Status:**
- [ ] "To email" field is set to `{{user_email}}`

**If NOT set correctly:**
- Change it to: `{{user_email}}`
- Click Save
- This is THE MOST CRITICAL setting!

---

### ✅ Check 8: Template Content Has Reset Link

1. **Still in template:** `template_xm7eo8h`
2. **Click "Content" tab**
3. **Look for:** `{{reset_link}}`

**The template MUST contain `{{reset_link}}` somewhere!**

**Status:**
- [ ] Template body contains `{{reset_link}}`

**If NOT present:**
- Add the reset link to the template
- Use the HTML template from: `HOW_TO_ADD_RESET_LINK_TO_EMAIL.md`
- Save the template

---

### ✅ Check 9: Public Key Matches

1. **In EmailJS Dashboard**, go to **"Account"** or **"API Keys"**
2. **Find "Public Key"**
3. **Verify it matches:** `lLPk2dZUpBzgR9IoR`

**Status:**
- [ ] Public key matches

**If different:**
- Copy the correct public key from dashboard
- Update `frontend/src/config/emailjsConfig.js` with the correct key

---

## 📋 Part 3: Code Configuration Verification

### ✅ Check 10: Configuration File Exists

**Verify file exists:**
```
frontend/src/config/emailjsConfig.js
```

**Status:**
- [ ] File exists
- [ ] Contains correct credentials

---

### ✅ Check 11: ForgotPassword Component Updated

**Verify file:**
```
frontend/src/pages/ForgotPassword.js
```

**Should import:**
```javascript
import { EMAILJS_CONFIG, createTemplateParams } from '../config/emailjsConfig';
```

**Status:**
- [ ] Import is present
- [ ] Component uses EMAILJS_CONFIG

---

## 📋 Part 4: Connection Testing

### ✅ Check 12: Browser Console Test

1. **Open your app:** http://localhost:3000
2. **Open browser console** (Press F12)
3. **Go to Console tab**
4. **Run this command:**
   ```javascript
   fetch('/api/auth/forgotpassword', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ email: 'test@example.com' })
   }).then(r => r.json()).then(console.log)
   ```

**Expected output:**
```javascript
{
  success: false,
  error: "User not found"  // This is OK! It means backend is working
}
```

**OR if email exists:**
```javascript
{
  success: true,
  resetToken: "abc123...",
  userName: "..."
}
```

**Status:**
- [ ] Backend responds (regardless of success/error)

---

### ✅ Check 13: EmailJS Connection Test

**Using the connection tester:**

1. **Open:** http://localhost:3000
2. **Open console** (F12)
3. **Copy entire file:** `frontend/src/utils/emailJSConnectionTester.js`
4. **Paste into console** and press Enter
5. **Run:** `testEmailJSConnection()`

**What it checks:**
- ✅ Configuration validity
- ✅ EmailJS library loaded
- ✅ Service connection
- ✅ Template configuration
- ✅ Option to send test email

**Status:**
- [ ] All checks pass

---

### ✅ Check 14: Send Real Test Email

1. **Go to:** http://localhost:3000/forgot-password
2. **Enter a REGISTERED email** (one that exists in your database)
3. **Click "Send Reset Instructions"**
4. **Watch browser console** for logs

**Expected console output:**
```
Step 1: Requesting reset token from backend...
Backend response: { success: true, resetToken: "...", userName: "..." }
Step 2: Preparing to send email via EmailJS...
EmailJS Configuration: { service: "service_qgtd9ts", ... }
Sending email with params: { user_email: "...", ... }
✅ Email sent successfully! { status: 200, text: "OK" }
```

**Status:**
- [ ] No errors in console
- [ ] Success message shown on page

---

### ✅ Check 15: Verify Email Received

1. **Check email inbox** (the one you entered)
2. **Also check SPAM folder!**
3. **Look for email from:** Women Scholarship Finder

**Email should contain:**
- [ ] Greeting with your name
- [ ] "Reset Password" button OR
- [ ] Reset link as text
- [ ] Link starts with: http://localhost:3000/reset-password/...

---

### ✅ Check 16: Test Reset Link

1. **Click the link** in the email
2. **Should open:** http://localhost:3000/reset-password/[token]
3. **Verify:**
   - [ ] Reset password page loads
   - [ ] No errors shown
   - [ ] Can enter new password

---

## 📋 Part 5: Test All User Types

### ✅ Check 17: Test for Regular User

1. **Login as regular user** (or use forgot password)
2. **Request password reset**
3. **Verify:**
   - [ ] Email received
   - [ ] Reset link works

---

### ✅ Check 18: Test for Provider

1. **Login as provider** (or use forgot password)
2. **Request password reset**
3. **Verify:**
   - [ ] Email received
   - [ ] Reset link works

---

### ✅ Check 19: Test for Admin

1. **Login as admin** (or use forgot password)
2. **Request password reset**
3. **Verify:**
   - [ ] Email received
   - [ ] Reset link works

---

## 📊 Connection Status Summary

After completing all checks, fill this out:

### Backend Status:
- [ ] ✅ Backend server running
- [ ] ✅ MongoDB connected
- [ ] ✅ Auth endpoints working

### Frontend Status:
- [ ] ✅ Frontend server running
- [ ] ✅ EmailJS library loaded
- [ ] ✅ Configuration files present

### EmailJS Status:
- [ ] ✅ EmailJS account active
- [ ] ✅ Service connected
- [ ] ✅ Template exists
- [ ] ✅ Template "To" field set to {{user_email}}
- [ ] ✅ Template contains {{reset_link}}
- [ ] ✅ Public key matches

### Testing Status:
- [ ] ✅ Backend API responds
- [ ] ✅ EmailJS connection test passes
- [ ] ✅ Test email sent successfully
- [ ] ✅ Email received in inbox
- [ ] ✅ Reset link works
- [ ] ✅ All user types tested

---

## 🚨 Common Issues and Solutions

### Issue 1: "recipients address is empty"
**Solution:** 
- Go to EmailJS template
- Set "To email" field to: `{{user_email}}`
- Save

### Issue 2: No reset link in email
**Solution:**
- Go to EmailJS template
- Add `{{reset_link}}` to email body
- Use HTML template from `HOW_TO_ADD_RESET_LINK_TO_EMAIL.md`

### Issue 3: Email not received
**Possible causes:**
- Check spam folder
- EmailJS daily limit reached (check dashboard)
- Service disconnected (reconnect in dashboard)
- Wrong email address

### Issue 4: Backend not responding
**Solution:**
- Make sure backend is running: `npm start`
- Check backend console for errors
- Verify MongoDB is connected

### Issue 5: EmailJS library not found
**Solution:**
```bash
cd frontend
npm install @emailjs/browser
```

---

## ✅ Final Verification Command

Run this in browser console to verify everything:

```javascript
// Quick verification
console.log('EmailJS Config:', {
  serviceId: 'service_qgtd9ts',
  templateId: 'template_xm7eo8h',
  publicKey: 'lLPk2dZUpBzgR9IoR',
  libraryLoaded: typeof emailjs !== 'undefined'
});
```

---

## 🎉 Success Criteria

You know everything is working when:

1. ✅ All checklist items are checked
2. ✅ Test email is received
3. ✅ Email contains clickable reset link
4. ✅ Reset link opens reset password page
5. ✅ Can successfully reset password
6. ✅ Works for all user types (User, Provider, Admin)

---

## 📞 Need Help?

If any check fails:

1. **Review the specific check** that failed
2. **Follow the solution** provided
3. **Re-test** after fixing
4. **Check the detailed guides:**
   - `EMAILJS_SETUP_GUIDE.md`
   - `HOW_TO_ADD_RESET_LINK_TO_EMAIL.md`
   - `EMAILJS_COMPLETE_SUMMARY.md`

---

## 🔧 Quick Troubleshooting Commands

```javascript
// In browser console:

// 1. Test EmailJS is loaded
console.log(typeof emailjs !== 'undefined' ? '✅ Loaded' : '❌ Not loaded');

// 2. Test backend
fetch('/api/auth/forgotpassword', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({email: 'test@test.com'})
}).then(r => r.json()).then(d => console.log('Backend:', d));

// 3. Full connection test
// (Copy emailJSConnectionTester.js first, then run:)
testEmailJSConnection();
```

---

**Complete this checklist to ensure your email service is fully connected and working!** ✅
