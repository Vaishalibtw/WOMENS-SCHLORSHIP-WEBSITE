const nodemailer = require('nodemailer');

const test = async () => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'whah ocup zaag crah'
        }
    });

    try {
        console.log('Verifying with spaces...');
        await transporter.verify();
        console.log('Verified!');
    } catch (err) {
        console.error('Failed:', err);
    }
};

test();
