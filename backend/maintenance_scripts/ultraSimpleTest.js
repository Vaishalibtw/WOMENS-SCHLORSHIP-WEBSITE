const nodemailer = require('nodemailer');

const test = async () => {
    console.log('Testing deep Gmail connection...');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'mutunoumqlkoikmm'
        }
    });

    try {
        await transporter.verify();
        console.log('✅ SUCCESS! Connection verified.');
    } catch (err) {
        console.error('❌ FAILED:', err.message);
    }
};

test();
