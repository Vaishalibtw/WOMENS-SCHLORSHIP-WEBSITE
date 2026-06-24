const nodemailer = require('nodemailer');
require('dotenv').config();

async function diagnose() {
    console.log('--- SMTP Diagnostic ---');
    console.log('User:', process.env.SMTP_USER);
    console.log('Host:', process.env.SMTP_HOST);
    console.log('Port:', process.env.SMTP_PORT);

    const pass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';
    console.log('Pass length:', pass.length);

    // Test 1: SMTPS (Port 465)
    console.log('\nTesting Port 465 (SSL/TLS)...');
    const transporter465 = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: process.env.SMTP_USER, pass: pass }
    });

    try {
        await transporter465.verify();
        console.log('✅ Port 465 Success!');
    } catch (err) {
        console.log('❌ Port 465 Fail:', err.message);
    }

    // Test 2: SMTP (Port 587)
    console.log('\nTesting Port 587 (STARTTLS)...');
    const transporter587 = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: pass }
    });

    try {
        await transporter587.verify();
        console.log('✅ Port 587 Success!');
    } catch (err) {
        console.log('❌ Port 587 Fail:', err.message);
    }

    process.exit();
}

diagnose();
