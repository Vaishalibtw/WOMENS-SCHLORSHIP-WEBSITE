const nodemailer = require('nodemailer');

const config = {
    user: 'yuvaranilingam@gmail.com',
    pass: 'vpgbaqfwwzksvgvu'
};

async function runTests() {
    const tests = [
        { name: 'Port 465 SSL', host: 'smtp.gmail.com', port: 465, secure: true },
        { name: 'Port 587 STARTTLS', host: 'smtp.gmail.com', port: 587, secure: false },
        { name: 'Gmail Service', service: 'gmail' }
    ];

    for (const t of tests) {
        console.log(`Testing ${t.name}...`);
        const transporter = nodemailer.createTransport({
            ...t,
            auth: { user: config.user, pass: config.pass }
        });

        try {
            await transporter.verify();
            console.log(`✅ ${t.name} SUCCESS!`);
        } catch (err) {
            console.log(`❌ ${t.name} FAIL: ${err.message}`);
        }
    }
}

runTests();
