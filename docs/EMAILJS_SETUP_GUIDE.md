# 🔧 EmailJS Setup Guide - Women Scholarship Finder

## ⚠️ CRITICAL: You Must Complete These Steps in EmailJS Dashboard

The error **"The recipients address is empty"** will persist until you configure your EmailJS template correctly. Follow these steps **EXACTLY**:

---

## 📋 Step-by-Step Configuration

### Step 1: Login to EmailJS Dashboard
1. Open your browser
2. Go to: **https://dashboard.emailjs.com/**
3. Login with your EmailJS credentials

---

### Step 2: Verify Your Email Service

1. In the left sidebar, click **"Email Services"**
2. Find your service: **`service_qgtd9ts`**
3. Verify the service is:
   - ✅ **Active** (green status)
   - ✅ **Connected** to your email provider (Gmail, etc.)
   - ✅ **Not showing any error messages**

4. If the service shows errors:
   - Click on the service
   - Click **"Reconnect"** or **"Test connection"**
   - Follow the prompts to re-authorize

---

### Step 3: Configure Email Template (MOST IMPORTANT!)

1. In the left sidebar, click **"Email Templates"**
2. Find template: **`template_xm7eo8h`**
3. Click on it to open the editor

#### 3.1: Set the "To" Field
**THIS IS THE CRITICAL STEP THAT FIXES THE ERROR!**

In the template settings section (usually at the top), find the field labeled **"To email"** or **"Recipients"**

**Change it to EXACTLY this:**
```
{{user_email}}
```

⚠️ Make sure you include the double curly braces `{{` and `}}`

#### 3.2: Set the "From" Field
```
Women Scholarship Finder
```

Or
```
{{from_name}}
```

#### 3.3: Set the Subject
```
Password Reset Request - Women Scholarship Finder
```

#### 3.4: Configure the Email Body

Click on the **"Content"** tab and use this template:

```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f7f7f7;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Women Scholarship Finder</h1>
  </div>
  
  <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #333; margin-top: 0;">Password Reset Request</h2>
    
    <p style="color: #666; font-size: 16px; line-height: 1.6;">
      Hello <strong>{{user_name}}</strong>,
    </p>
    
    <p style="color: #666; font-size: 16px; line-height: 1.6;">
      You requested to reset your password for your Women Scholarship Finder account.
    </p>
    
    <p style="color: #666; font-size: 16px; line-height: 1.6;">
      Click the button below to reset your password:
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="{{reset_link}}" 
         style="background: linear-gradient(45deg, #667eea, #764ba2); 
                color: white; 
                padding: 15px 40px; 
                text-decoration: none; 
                border-radius: 5px; 
                font-weight: bold; 
                display: inline-block;
                font-size: 16px;">
        Reset Password
      </a>
    </div>
    
    <p style="color: #999; font-size: 14px; line-height: 1.6;">
      Or copy and paste this link into your browser:<br>
      <a href="{{reset_link}}" style="color: #667eea; word-break: break-all;">{{reset_link}}</a>
    </p>
    
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee;">
      <p style="color: #999; font-size: 14px;">
        ⏱️ <strong>This link will expire in 10 minutes.</strong>
      </p>
      
      <p style="color: #999; font-size: 14px;">
        If you didn't request this password reset, please ignore this email. 
        Your password will remain unchanged.
      </p>
    </div>
    
    <div style="margin-top: 30px; text-align: center;">
      <p style="color: #999; font-size: 12px; margin: 5px 0;">
        Best regards,<br>
        <strong>{{from_name}}</strong>
      </p>
    </div>
  </div>
</div>
```

#### 3.5: Verify Template Variables

Make sure these variables are recognized (they should turn a different color when typed correctly):
- `{{user_email}}` - in the "To" field
- `{{user_name}}` - in the email body
- `{{reset_link}}` - in the email body
- `{{from_name}}` - in the email body

#### 3.6: Save the Template

1. Click **"Save"** button (usually in the top right)
2. Wait for confirmation message

---

### Step 4: Verify Public Key

1. In the left sidebar, click **"Account"** or **"API Keys"**
2. Find your **Public Key**
3. Verify it matches: **`lLPk2dZUpBzgR9IoR`**

If it doesn't match:
- Update the public key in the code
- OR use the correct public key shown in the dashboard

---

### Step 5: Test Your Configuration

1. Open your application: http://localhost:3000/forgot-password
2. Enter a valid email address (use your own email for testing)
3. Click **"Send Reset Instructions"**
4. Check the browser console (F12) for detailed logs
5. Check your email inbox (and spam folder!)

---

## 🐛 Troubleshooting

### Error: "The recipients address is empty" (422)
**Solution:** 
- Go back to Step 3.1
- Make sure the "To email" field in your template is set to `{{user_email}}`
- Save the template again
- Clear browser cache and try again

### Error: "Template not found" (404)
**Solution:**
- Verify template ID is exactly: `template_xm7eo8h`
- Check if the template exists in your EmailJS dashboard
- Make sure the template is published/active

### Error: "Service not found" (404)
**Solution:**
- Verify service ID is exactly: `service_qgtd9ts`
- Check if the service is connected in your EmailJS dashboard

### Error: "Unauthorized" (401)
**Solution:**
- Verify public key is correct: `lLPk2dZUpBzgR9IoR`
- Check if API keys are enabled in your account settings

### No Email Received
**Possible causes:**
1. **Check spam folder** - EmailJS emails often end up in spam
2. **Email service not connected** - Reconnect in EmailJS dashboard
3. **Daily limit reached** - Check your EmailJS usage quota
4. **Invalid email address** - Make sure the test email is valid

---

## ✅ Verification Checklist

Before testing, verify:

- [ ] EmailJS account is logged in
- [ ] Service `service_qgtd9ts` is active and connected
- [ ] Template `template_xm7eo8h` exists
- [ ] Template "To email" field is set to `{{user_email}}`
- [ ] Template content includes all required variables
- [ ] Template is saved
- [ ] Public key matches: `lLPk2dZUpBzgR9IoR`
- [ ] Frontend application is running (npm run dev)
- [ ] Backend application is running (npm start)

---

## 📊 Expected Flow

1. **User enters email** on forgot password page
2. **Frontend calls backend** → `/api/auth/forgotpassword`
3. **Backend generates token** for User/Provider/Admin
4. **Backend returns** `resetToken` and `userName` to frontend
5. **Frontend calls EmailJS** with configured template
6. **EmailJS sends email** to the user
7. **User receives email** with reset link
8. **User clicks link** → redirected to reset password page
9. **User resets password** successfully

---

## 🎯 Testing Different User Types

The email service works for ALL user types:

### Test User (Regular Student)
- Email: Any user registered as a regular user
- Model: User
- Works: ✅

### Test Provider (Scholarship Provider)
- Email: Any user registered as a provider
- Model: Provider  
- Works: ✅

### Test Admin (System Administrator)
- Email: Any user registered as an admin
- Model: Admin
- Works: ✅

All three user types share the same EmailJS configuration!

---

## 📝 Notes

- The backend stores reset tokens for 10 minutes
- Reset tokens are hashed before storing in database
- Same reset flow works for Users, Providers, and Admins
- EmailJS has a free tier with 200 emails/month
- Consider upgrading EmailJS if you need more emails

---

## 🆘 Still Having Issues?

1. **Check browser console** - Look for detailed error messages
2. **Check EmailJS dashboard** - Look for failed sends in history
3. **Check backend logs** - Make sure tokens are being generated
4. **Test with a different email** - Sometimes email providers block certain domains
5. **Try a different browser** - Clear cache and cookies

---

## 📞 Support Resources

- EmailJS Documentation: https://www.emailjs.com/docs/
- EmailJS Dashboard: https://dashboard.emailjs.com/
- Application Logs: Check browser console (F12)

---

**After completing these steps, your password reset emails should work perfectly for all user types!** 🎉
