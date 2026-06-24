# 🔗 HOW TO ADD THE RESET LINK TO YOUR EMAIL

## The Problem
Your email says "click the link below" but shows NO LINK! 
This is because your EmailJS template doesn't include the {{reset_link}} variable.

## The Solution
You need to update your EmailJS template to include the reset link.

---

## STEP-BY-STEP FIX

### Step 1: Login to EmailJS Dashboard
Go to: https://dashboard.emailjs.com/

### Step 2: Edit Your Template
1. Click "Email Templates" in the sidebar
2. Find template: `template_xm7eo8h`
3. Click to edit it

### Step 3: Update the Template Content

Replace your current email body with this HTML:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f4; padding: 20px;">
        <tr>
            <td align="center">
                <!-- Main Container -->
                <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                    
                    <!-- Header with Gradient -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">
                                Women Scholarship Finder
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            
                            <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">
                                Reset Your Password
                            </h2>
                            
                            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 15px 0;">
                                Hello <strong>{{user_name}}</strong>,
                            </p>
                            
                            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 15px 0;">
                                We received a request to reset your password for your Women Scholarship Finder account.
                            </p>
                            
                            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                                Click the button below to reset your password:
                            </p>
                            
                            <!-- Reset Password Button -->
                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" style="padding: 20px 0;">
                                        <a href="{{reset_link}}" 
                                           target="_blank"
                                           style="display: inline-block;
                                                  background: linear-gradient(45deg, #667eea, #764ba2);
                                                  color: #ffffff;
                                                  text-decoration: none;
                                                  padding: 15px 40px;
                                                  border-radius: 5px;
                                                  font-size: 18px;
                                                  font-weight: bold;
                                                  box-shadow: 0 4px 15px rgba(118, 75, 162, 0.3);">
                                            Reset Password
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Link as text (fallback) -->
                            <p style="color: #999999; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0; border-top: 1px solid #eeeeee; padding-top: 20px;">
                                Or copy and paste this link into your browser:<br>
                                <a href="{{reset_link}}" style="color: #667eea; word-break: break-all;">{{reset_link}}</a>
                            </p>
                            
                            <!-- Expiry Notice -->
                            <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                <p style="color: #856404; font-size: 14px; margin: 0; line-height: 1.6;">
                                    ⏱️ <strong>Important:</strong> This link will expire in 10 minutes for security reasons.
                                </p>
                            </div>
                            
                            <!-- Security Notice -->
                            <p style="color: #999999; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                                If you didn't request this password reset, please ignore this email. 
                                Your password will remain unchanged and your account remains secure.
                            </p>
                            
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
                            <p style="color: #666666; font-size: 14px; margin: 0 0 10px 0;">
                                Best regards,
                            </p>
                            <p style="color: #333333; font-size: 16px; font-weight: bold; margin: 0;">
                                {{from_name}}
                            </p>
                            <p style="color: #999999; font-size: 12px; margin: 20px 0 0 0;">
                                This is an automated message, please do not reply to this email.
                            </p>
                        </td>
                    </tr>
                    
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
```

### Step 4: CRITICAL - Set the "To" Field
In the template settings at the top, make sure:
- **To email:** `{{user_email}}`

### Step 5: Save the Template
Click the "Save" button

---

## 🎨 What This Template Includes

✅ **Beautiful gradient header** (Purple theme)
✅ **Large "Reset Password" button** (clickable link)
✅ **Fallback text link** (in case button doesn't work)
✅ **User's name** personalized
✅ **10-minute expiry warning**
✅ **Security notice**
✅ **Professional footer**

---

## 📧 Email Preview

The email will look like this:

```
┌────────────────────────────────────────────┐
│  Women Scholarship Finder                  │  ← Purple gradient header
│  (Purple gradient background)              │
├────────────────────────────────────────────┤
│                                            │
│  Reset Your Password                       │
│                                            │
│  Hello John Doe,                           │
│                                            │
│  We received a request to reset your       │
│  password for your Women Scholarship       │
│  Finder account.                           │
│                                            │
│  Click the button below:                   │
│                                            │
│      ┌──────────────────────┐              │
│      │  Reset Password      │  ← Big button
│      └──────────────────────┘              │
│                                            │
│  Or copy this link:                        │
│  http://localhost:3000/reset-password/...  │
│                                            │
│  ⏱️ This link expires in 10 minutes        │
│                                            │
│  If you didn't request this, ignore it.   │
│                                            │
├────────────────────────────────────────────┤
│  Best regards,                             │
│  Women Scholarship Finder                  │
└────────────────────────────────────────────┘
```

---

## 🔍 Key Variables Used

The template uses these variables (automatically filled by the code):

- `{{user_email}}` - Where to send (in "To" field)
- `{{user_name}}` - User's name
- `{{reset_link}}` - The clickable reset URL ← **THIS IS CRITICAL!**
- `{{from_name}}` - Application name

---

## ✅ After Saving the Template

1. Go back to your app: http://localhost:3000/forgot-password
2. Enter your email
3. Click "Send Reset Instructions"
4. Check your email
5. You should now see a **big purple "Reset Password" button**
6. Click the button to reset your password

---

## 🎯 Why This Fixes The Problem

**Before:** Your template said "click the link below" but didn't include `{{reset_link}}`
**After:** The template now has TWO ways to access the link:
1. A clickable button: `<a href="{{reset_link}}">Reset Password</a>`
2. A text link as backup: The full URL is also shown

---

## 📱 Mobile Friendly

This template is responsive and works on:
✅ Desktop computers
✅ Tablets
✅ Mobile phones

---

## 🔐 Security Features

✅ HTTPS link (when in production)
✅ 10-minute expiry warning clearly shown
✅ Security notice if user didn't request reset
✅ No password shown in email (only reset link)

---

## 🎨 Color Scheme

Matches your app's design:
- Primary: `#667eea` (Blue-purple)
- Secondary: `#764ba2` (Deep purple)
- Gradient background for premium look

---

## ⚠️ IMPORTANT NOTES

1. **You MUST update the template in EmailJS dashboard** - The code is already sending the link, but the template needs to display it
2. **The template must be in HTML format** - Not plain text
3. **Test after saving** - Always test to make sure the link appears

---

## 🧪 Quick Test

After updating the template:

1. Open forgot password page
2. Enter your email
3. Submit
4. Check email - you should see:
   - ✅ Purple header with app name
   - ✅ "Hello [Your Name]"
   - ✅ Purple "Reset Password" button
   - ✅ Text link as backup
   - ✅ Expiry warning

---

## 🎉 Result

Users will receive a **professional, beautiful, branded email** with a clearly visible reset button and backup text link that actually works!

---

**Now go update your EmailJS template and test it!** 🚀
