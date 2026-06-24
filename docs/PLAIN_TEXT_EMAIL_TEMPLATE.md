# Simple Plain Text Email Template (Alternative)

If you prefer a simple plain text email instead of HTML, use this template:

---

## Plain Text Template for EmailJS

### Template Settings:
```
To: {{user_email}}
From: Women Scholarship Finder
Subject: Password Reset Request - Women Scholarship Finder
```

### Template Body (Plain Text):
```
Hello {{user_name}},

You requested to reset your password for your Women Scholarship Finder account.

RESET YOUR PASSWORD:
Click or copy this link into your browser:

{{reset_link}}

⏱️ IMPORTANT: This link will expire in 10 minutes for security reasons.

If you didn't request this password reset, please ignore this email. Your password will remain unchanged.

---
Best regards,
{{from_name}}

This is an automated message. Please do not reply to this email.
```

---

## How to Add This to EmailJS

1. Go to: https://dashboard.emailjs.com/
2. Click "Email Templates"
3. Edit template: `template_xm7eo8h`
4. **In "To email" field:** `{{user_email}}`
5. **In "Content" tab:** Paste the plain text template above
6. **Save**

---

## Example of How It Looks

```
From: Women Scholarship Finder
To: user@example.com
Subject: Password Reset Request - Women Scholarship Finder

Hello John Doe,

You requested to reset your password for your Women Scholarship Finder account.

RESET YOUR PASSWORD:
Click or copy this link into your browser:

http://localhost:3000/reset-password/abc123token456

⏱️ IMPORTANT: This link will expire in 10 minutes for security reasons.

If you didn't request this password reset, please ignore this email. Your password will remain unchanged.

---
Best regards,
Women Scholarship Finder

This is an automated message. Please do not reply to this email.
```

---

## Plain Text vs HTML

### Plain Text (Simple):
✅ Works in all email clients
✅ Fast and simple
✅ No formatting issues
❌ Not as visually appealing
❌ No button (just link)

### HTML (Professional):
✅ Beautiful design
✅ Branded with your colors
✅ Big clickable button
✅ More professional
❌ Might have rendering issues in some email clients

---

## Which One to Use?

- **Use PLAIN TEXT if:** You want simplicity and maximum compatibility
- **Use HTML if:** You want a professional, branded look

**I recommend the HTML version** from the other guide for a better user experience!

---

## The Key Point

**The CRITICAL part is including:** `{{reset_link}}`

Without this variable, users won't see the reset link, which is why your current email shows "click the link below" but has no actual link!

---

**Make sure your template includes `{{reset_link}}` somewhere in the body!** 🔑
