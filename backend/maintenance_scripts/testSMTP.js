const nodemailer = require('nodemailer');
require('dotenv').config();

const testSMTP = async () => {
    console.log('--- SMTP TEST ---');
    console.log('User:', process.env.SMTP_USER);
    console.log('Host:', process.env.SMTP_HOST);
    console.log('Port:', process.env.SMTP_PORT);

    // Create transporter
    if (process.env.SMTP_PASS === 'REPLACE_WITH_16_CHAR_APP_PASSWORD_NO_SPACES' || process.env.SMTP_PASS.includes('xxxx')) {
        console.error('\n🛑 ERROR: You are still using the placeholder in .env!');
        console.error('Please replace REPLACE_WITH_16_CHAR_APP_PASSWORD_NO_SPACES with your REAL Google App Password.');
        console.error('Follow the steps in EMAIL_SETUP_GUIDE.md to get one.\n');
        process.exit(1);
    }

    const config = {
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    };

    console.log('Attempting to connect with App Password...');
    const transporter = nodemailer.createTransport(config);

    try {
        await transporter.verify();
        console.log('✅ SUCCESS: SMTP connection verified!');

        console.log('Attempting to send a test email...');
        const info = await transporter.sendMail({
            from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
            to: process.env.SMTP_USER, // Send to self
            subject: 'SMTP Test - Women Scholarship Finder',
            text: 'If you are reading this, your email configuration is working correctly!'
        });

        console.log('✅ SUCCESS: Test email sent!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('❌ FAILURE: SMTP Error occurred:');
        console.error(error);

        if (error.code === 'EAUTH') {
            console.log('\n💡 TIP: Authentication failed. This usually means:');
            console.log('1. The App Password is incorrect.');
            console.log('2. Two-Factor Authentication is not enabled on the Google account.');
            console.log('3. The email address is incorrect.');
        }
    }
    process.exit();
};

testSMTP();
