const nodemailer = require('nodemailer');

async function test() {
    console.log('Testing new password with OLD email...');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'vaishalisri3105@gmail.com',
            pass: 'vpgbaqfwwzksvgvu'
        }
    });

    try {
        await transporter.verify();
        console.log('✅ SUCCESS! The password belongs to vaishalisri3105@gmail.com');
    } catch (err) {
        console.log(`❌ Fail: ${err.message}`);
    }
}

test();
