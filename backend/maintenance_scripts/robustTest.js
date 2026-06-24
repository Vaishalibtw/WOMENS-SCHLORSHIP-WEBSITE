const { sendEmail } = require('./utils/emailService');
require('dotenv').config();

const test = async () => {
    try {
        console.log('Sending test email via emailService...');
        const info = await sendEmail({
            email: process.env.SMTP_USER,
            subject: 'Test Email Service',
            html: '<h1>Success!</h1>'
        });
        console.log('Email sent:', info.messageId);
    } catch (err) {
        console.error('Test failed:', err);
    }
};

test();
