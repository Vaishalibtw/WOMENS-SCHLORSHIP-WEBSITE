require('dotenv').config();
const { sendEmail } = require('./utils/emailService');

const test = async () => {
    try {
        console.log('Sending test email via emailService to ' + process.env.SMTP_USER + '...');
        const info = await sendEmail({
            email: process.env.SMTP_USER,
            subject: 'SMTP Success Notification',
            html: '<h1>Your Email Service is Connected!</h1><p>The Women Scholarship Finder website is now successfully connected to your email account.</p>'
        });
        console.log('✅ Success! Email sent:', info.messageId);
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        if (err.responseCode === 535) {
            console.log('Tip: This usually means the App Password is wrong or changed.');
        } else if (err.code === 'EAUTH') {
            console.log('Tip: Gmail authentication failed. Check if 2FA is on and the App Password is correct.');
        }
    }
    process.exit();
};

test();
