const nodemailer = require('nodemailer');
require('dotenv').config();

function testPass() {
    const rawPass = process.env.SMTP_PASS;
    const cleanPass = rawPass ? rawPass.replace(/\s+/g, '') : '';

    console.log('--- PASSWORD CHECK ---');
    console.log('Raw Pass Length:', rawPass ? rawPass.length : 0);
    console.log('Clean Pass Length:', cleanPass.length);
    console.log('First 2 chars:', cleanPass.substring(0, 2));
    console.log('Last 2 chars:', cleanPass.substring(cleanPass.length - 2));
}

testPass();
