# Email Configuration Guide for Password Reset & Notifications

## Overview
This system uses **SMTP (Simple Mail Transfer Protocol)** to send password reset emails and scholarship status notification emails to users and providers.

## SMTP Configuration

### Using Gmail SMTP (Recommended for Development/Small Projects)

1. **Enable 2-Factor Authentication on your Gmail account**
   - Go to Google Account Settings → Security
   - Enable 2-Step Verification

2. **Generate an App Password**
   - Go to Google Account → Security → 2-Step Verification
   - Scroll down to "App passwords"
   - Select app: "Mail"
   - Select device: "Other (Custom name)" → Enter "Scholarship Finder"
   - Click "Generate"
   - Copy the 16-character app password

3. **Update .env file in the backend folder**

```env
# SMTP Configuration for Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-character-app-password
FROM_EMAIL=Women Scholarship Finder <noreply@scholarship-finder.com>
FROM_NAME=Women Scholarship Finder
CLIENT_URL=http://localhost:3000
```

**Important Notes:**
- Replace `your-gmail-address@gmail.com` with your actual Gmail address
- Replace `your-16-character-app-password` with the app password you generated (no spaces)
- Do NOT use your regular Gmail password
- The `FROM_EMAIL` can have a custom name, but emails will still send from your Gmail address

### Alternative SMTP Providers

#### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

#### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASS=your-mailgun-smtp-password
```

#### AWS SES
```env
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_USER=your-ses-smtp-username
SMTP_PASS=your-ses-smtp-password
```

## Email Features Implemented

### 1. Password Reset Email
**Trigger:** User/Provider clicks "Forgot Password" and enters their email

**Flow:**
1. User enters email on `/forgot-password` page
2. Backend generates a secure reset token (15-minute expiry)
3. Token is saved in database with expiration time
4. Email sent with reset link: `http://localhost:3000/reset-password/{token}`
5. User clicks link and enters new password
6. Password is securely hashed using bcrypt and updated in database

**Email Content:**
- Professional HTML template with branding
- Secure reset button
- Plaintext token link backup
- 15-minute expiry warning
- Security tips

### 2. Scholarship Status Notification Email
**Trigger:** Provider updates application status to "shortlisted", "awarded", or "rejected"

**Flow:**
1. Provider changes application status in dashboard
2. Backend updates application status in database
3. Email automatically sent to applicant's registered email
4. Real-time socket notification also sent to user's dashboard
5. User receives both email and in-app notification

**Email Content:**
- Status-specific message and color coding
- Scholarship details
- Provider name
- Application date
- Dashboard link
- Encouragement message

## Security Features

### SMTP Security
- **TLS Encryption:** Port 587 with STARTTLS
- **Authentication Required:** Username and password/API key
- **Secure Token Generation:** Crypto-based random tokens
- **Token Expiry:** 15 minutes for password reset

### Password Security
- **Bcrypt Hashing:** All passwords hashed before storage
- **No Plaintext Storage:** Passwords never stored in plaintext
- **Token-Based Reset:** Reset tokens are hashed in database
- **One-Time Use:** Reset tokens invalidated after use

## Testing the Email System

### 1. Test Password Reset

```bash
# Navigate to frontend
cd frontend
npm run dev

# Navigate to backend (in another terminal)
cd backend
npm start
```

1. Open browser: `http://localhost:3000/forgot-password`
2. Enter a registered user's email
3. Check the email inbox for reset link
4. Click the link and set new password
5. Login with new password

### 2. Test Scholarship Notification

1. Login as a provider
2. Go to "Applications" tab
3. Change an application status to "Shortlisted" or "Awarded"
4. Check the applicant's email inbox for notification

### 3. Check Email Sending Logs

Backend console will show:
```
Email sent: <message-id>
```

If there's an error:
```
Email send error: <error details>
```

## Troubleshooting

### "Email could not be sent" Error

**Check:**
1. ✅ Gmail 2FA is enabled
2. ✅ App password is correctly generated and copied (16 characters, no spaces)
3. ✅ `.env` file has correct SMTP credentials
4. ✅ Backend server was restarted after updating `.env`
5. ✅ Gmail account is not blocking "less secure apps"

### "Invalid credentials" Error

**Solutions:**
- Regenerate app password
- Ensure no extra spaces in `.env` variables
- Try using your Gmail address as SMTP_USER instead of "apikey"

### Emails go to Spam

**Solutions:**
- Use a verified domain for FROM_EMAIL (production)
- Configure SPF, DKIM, and DMARC records (production)
- Use professional email service (SendGrid, Mailgun) for production

### Reset link expired

**Solution:**
- 15-minute expiry is by design for security
- User can request a new reset link from forgot password page
- Old tokens are automatically invalidated

## Production Recommendations

For production deployment, consider:

1. **Use Professional Email Service**
   - SendGrid (99.9% delivery rate)
   - Mailgun (Good for transactional emails)
   - AWS SES (Cost-effective, scalable)

2. **Domain Configuration**
   - Register a custom domain
   - Configure SPF records
   - Set up DKIM signing
   - Configure DMARC policy

3. **Email Templates**
   - Professional branding
   - Mobile-responsive design
   - Unsubscribe links (for notifications)
   - Legal footer

4. **Rate Limiting**
   - Limit password reset requests (e.g., 3 per hour per email)
   - Implement CAPTCHA for forgot password
   - Monitor for abuse

5. **Environment Variables**
   - Never commit `.env` file to Git
   - Use different credentials for dev/staging/production
   - Rotate SMTP credentials regularly

## API Endpoints

### Password Reset
```http
POST /api/auth/forgotpassword
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent successfully. Please check your email inbox."
}
```

### Reset Password
```http
PUT /api/auth/resetpassword/:token
Content-Type: application/json

{
  "password": "newPassword123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt-token-here",
  "user": { ... }
}
```

## Email Templates Location

- **Backend:** `backend/utils/emailService.js`
  - `sendPasswordResetEmail()` - Password reset template
  - `sendScholarshipStatusEmail()` - Scholarship notification template

To customize email templates, edit the HTML in these functions.

## Support

For issues with email delivery:
1. Check backend console logs
2. Verify SMTP credentials
3. Test with a different email provider
4. Ensure firewall allows outbound SMTP (port 587)
5. Check Gmail "Sent" folder to verify emails are being sent

---

**Last Updated:** February 8, 2026
**Protocol:** SMTP over TLS (Port 587)
**Authentication:** Username/Password or API Key
