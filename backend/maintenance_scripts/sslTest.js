const nodemailer = require('nodemailer');

async function test() {
    console.log('--- TEST: Port 465 SSL ---');
    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'vpgbaqfwwzksvgvu'
        }
    });

    try {
        await transporter.verify();
        console.log('✅ Port 465 Success!');
    } catch (err) {
        console.log('❌ Port 465 Fail:', err.message);
    }
}

test();
