const nodemailer = require('nodemailer');

async function test() {
    console.log('--- CRITICAL TEST: Hardcoded Credentials ---');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'vpgbaqfwwzksvgvu' // The newest one you provided
        }
    });

    try {
        await transporter.verify();
        console.log('✅ SUCCESS! HARDCODED LOGIN WORKS.');
    } catch (err) {
        console.log('❌ FAIL:', err.message);
    }
}

test();
