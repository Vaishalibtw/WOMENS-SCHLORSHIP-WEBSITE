const nodemailer = require('nodemailer');

async function test() {
    console.log('Testing with spaces in password...');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'vpgb aqfw wzks vgvu'
        }
    });

    try {
        await transporter.verify();
        console.log('✅ Success with spaces!');
    } catch (err) {
        console.log(`❌ Fail with spaces: ${err.message}`);
    }
}

test();
