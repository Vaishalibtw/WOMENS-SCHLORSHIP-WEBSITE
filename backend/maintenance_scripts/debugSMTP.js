const nodemailer = require('nodemailer');
require('dotenv').config();

const run = async () => {
    console.log('User:', process.env.SMTP_USER);
    console.log('Raw Pass Length:', process.env.SMTP_PASS ? process.env.SMTP_PASS.length : 0);

    // Exact same logic as emailService.js
    const pass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';
    console.log('Stripped Pass Length:', pass.length);

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: pass
        },
        logger: true,
        debug: true
    });

    try {
        console.log('Attempting verify...');
        await transporter.verify();
        console.log('Verified successfully!');
    } catch (err) {
        console.error('Verify failed:', err);
    }
};

run();
