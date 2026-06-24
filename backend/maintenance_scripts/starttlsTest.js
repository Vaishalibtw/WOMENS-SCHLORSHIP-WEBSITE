const nodemailer = require('nodemailer');

async function test() {
    console.log('--- TEST: Port 587 STARTTLS ---');
    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // STARTTLS
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'vpgbaqfwwzksvgvu'
        }
    });

    try {
        await transporter.verify();
        console.log('✅ Port 587 Success!');
    } catch (err) {
        console.log('❌ Port 587 Fail:', err.message);
    }
}

test();
