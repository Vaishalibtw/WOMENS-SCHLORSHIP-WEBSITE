const nodemailer = require('nodemailer');

async function test() {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'yuvaranilingam@gmail.com',
            pass: 'vpgbaqfwwzksvgvu'
        }
    });

    try {
        await transporter.verify();
        console.log('SUCCESS');
    } catch (err) {
        console.log('--- GMAIL ERROR DETAIL ---');
        console.log('Code:', err.code);
        console.log('Response:', err.response);
        console.log('Full Message:', err.message);
    }
}

test();
