const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'yuvaranilingam@gmail.com',
        pass: 'mutunoumqlkoikmm'
    }
});
transporter.verify((err, success) => {
    if (err) console.log('FAIL:', err.message);
    else console.log('SUCCESS');
    process.exit();
});
