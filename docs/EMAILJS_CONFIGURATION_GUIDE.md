# EmailJS Template Configuration Guide

## Problem
Error: "The recipients address is empty" (422 status code)

## Solution

You need to configure your EmailJS template (`template_xm7eo8h`) correctly. Follow these steps:

### Step 1: Go to EmailJS Dashboard
1. Visit: https://dashboard.emailjs.com/
2. Login with your account
3. Navigate to **Email Templates**
4. Find template: `template_xm7eo8h`

### Step 2: Configure the Template "To" Field

In the template settings, you need to set the **"To email"** field correctly. There are two ways:

#### Option A: Use Dynamic Variable (Recommended)
In the "To email" field, enter:
```
{{user_email}}
```

OR

```
{{to_email}}
```

This will use the email address passed from your frontend code.

#### Option B: Use a Test Email
For testing, you can temporarily hardcode an email:
```
vaishalisri3105@gmail.com
```

### Step 3: Template Content

Your email template should look like this:

**Subject:**
```
Password Reset Request - Women Scholarship Finder
```

**Content:**
```
Hello {{user_name}},

You requested to reset your password for Women Scholarship Finder.

Click the link below to reset your password:
{{reset_link}}

This link will expire in 10 minutes.

If you didn't request this, please ignore this email.

Best regards,
{{from_name}}
```

### Step 4: Template Variables

Make sure these variables are available in your template:
- `{{user_email}}` or `{{to_email}}` - Recipient's email (MUST be in "To email" field)
- `{{user_name}}` - User's name
- `{{reset_link}}` - Password reset link
- `{{from_name}}` - Sender name (Women Scholarship Finder)

### Step 5: Email Service Settings

1. Go to **Email Services** in EmailJS dashboard
2. Select your service: `service_qgtd9ts`
3. Make sure it's properly connected to your email provider (Gmail, etc.)

### Step 6: Test the Configuration

After updating the template:
1. Save the template
2. Go back to your application
3. Try the forgot password feature again with email: `vaishalisri3105@gmail.com`

---

## Quick Fix for Testing

If you want to test immediately, in your EmailJS template settings:

**In the "To email" field, put:**
```
{{user_email}}
```

**In the "From name" field, put:**
```
Women Scholarship Finder
```

**In the "Reply to" field, put:**
```
noreply@womenscholarshipfinder.com
```

---

## Common Issues

### Issue 1: No recipient field
**Solution:** Make sure the "To email" field in template uses `{{user_email}}` or `{{to_email}}`

### Issue 2: Service not connected
**Solution:** Reconnect your email service in EmailJS dashboard

### Issue 3: Public key invalid
**Solution:** Verify your public key is: `lLPk2dZUpBzgR9IoR`

---

## Screenshots Location (for reference)

When you're in the EmailJS template editor:

1. **Settings Tab:**
   - To email: `{{user_email}}`
   - From name: `{{from_name}}`
   - Subject: Password Reset Request - Women Scholarship Finder

2. **Content Tab:**
   - Use the HTML template provided above

---

## Testing Checklist

- [ ] Template "To email" field is set to `{{user_email}}`
- [ ] Template has all required variables: user_name, reset_link, from_name
- [ ] Email service is connected and active
- [ ] Public key matches: `lLPk2dZUpBzgR9IoR`
- [ ] Template ID matches: `template_xm7eo8h`
- [ ] Service ID matches: `service_qgtd9ts`

---

## Expected Behavior After Fix

1. User enters email on forgot password page
2. Frontend calls backend to get reset token
3. Frontend calls EmailJS to send email
4. User receives email with reset link
5. User clicks link and resets password

---

## Support

If issues persist, check:
- EmailJS dashboard for error logs
- Browser console for detailed error messages
- Backend console for token generation logs
