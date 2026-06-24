const nodemailer = require('nodemailer');

const config = {
    user: 'yuvaranilingam@gmail.com',
    pass: 'vpgbaqfwwzksvgvu'
};

async function testGmailService() {
    console.log('Testing GMAIL SERVICE shortcut...');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: config.user, pass: config.pass }
    });

    try {
        await transporter.verify();
        console.log('✅ GMAIL SERVICE SUCCESS!');
    } catch (err) {
        console.log(`❌ GMAIL SERVICE FAIL: ${err.message}`);
    }
}

testGmailService();
