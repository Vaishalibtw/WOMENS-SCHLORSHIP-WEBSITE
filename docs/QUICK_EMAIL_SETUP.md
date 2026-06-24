# Quick Start Guide - Email Configuration

## ⚡ 5-Minute Setup for Gmail SMTP

### Step 1: Enable Gmail 2-Factor Authentication

1. Go to: https://myaccount.google.com/security
2. Click on "2-Step Verification"
3. Follow the prompts to enable 2FA

### Step 2: Generate App Password

1. Go to: https://myaccount.google.com/apppasswords
2. Select app: **Mail**
3. Select device: **Other (Custom name)**
4. Enter name: `Scholarship Finder`
5. Click **Generate**
6. **Copy the 16-character password** (shown without spaces)

### Step 3: Update Backend .env File

Open: `backend/.env`

Update these lines:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-actual-email@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
FROM_EMAIL=Women Scholarship Finder <noreply@scholarship-finder.com>
FROM_NAME=Women Scholarship Finder
CLIENT_URL=http://localhost:3000
```

**Replace:**
- `your-actual-email@gmail.com` → Your Gmail address
- `abcd efgh ijkl mnop` → The 16-character app password (remove spaces)

### Step 4: Restart Backend Server

```bash
# Stop the current backend server (Ctrl+C)
# Then restart:
cd backend
npm start
```

## ✅ Test Password Reset

1. Open browser: http://localhost:3000/forgot-password
2. Enter a registered user's email
3. Click "Send Reset Link"
4. Check email inbox (including spam folder)
5. Click the reset link in email
6. Set new password
7. Login with new password

## ✅ Test Scholarship Notifications

1. Login as a **provider**
2. Go to "Applications" tab
3. Click on any application
4. Change status to "Shortlisted" or "Awarded"
5. Check the **applicant's email** inbox
6. Email should arrive within 1-2 minutes

## 🐛 Common Issues

### Email not sending?

**Check:**
```bash
# 1. View backend console for errors
# Look for: "Email send error:"

# 2. Verify .env file is updated
cat backend/.env | grep SMTP

# 3. Ensure backend server was restarted after .env changes

# 4. Test SMTP credentials manually (optional)
```

### "Invalid credentials" error?

**Solution:**
1. Regenerate Gmail app password
2. Copy it again (ensure no spaces)
3. Update .env file
4. Restart backend server

### Email goes to spam?

**Solution:**
- Gmail may flag it as spam first time
- Mark as "Not Spam" to whitelist
- For production, use professional SMTP (SendGrid, Mailgun)

## 📧 Email Features

### Forgot Password Email:
- ✅ Professional HTML design
- ✅ Secure reset button
- ✅ 15-minute expiry
- ✅ Security tips

### Scholarship Status Email:
- ✅ Status-specific messages
- ✅ Color-coded badges
- ✅ Scholarship details
- ✅ Dashboard link

## 🔒 Security

- Passwords encrypted with **bcrypt**
- Reset tokens expire in **15 minutes**
- Tokens are **one-time use only**
- All emails sent over **TLS encryption**

## 📝 Important Notes

1. **Never commit .env file to Git** (already in .gitignore)
2. **Use different credentials** for development vs production
3. **Gmail has send limits**: 500 emails/day for free accounts
4. **For production**: Use SendGrid, Mailgun, or AWS SES

## 🚀 Production Switch (Later)

When ready for production, switch to professional SMTP:

### SendGrid Example:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your-sendgrid-api-key
FROM_EMAIL=Women Scholarship Finder <noreply@yourdomain.com>
CLIENT_URL=https://yourdomain.com
```

---

**Need Help?**
- Check `EMAIL_SETUP_GUIDE.md` for detailed instructions
- Review `PASSWORD_RESET_IMPLEMENTATION.md` for technical details
- Check backend console logs for error messages

**Last Updated:** February 8, 2026
