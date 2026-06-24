// Simple email util stub. Replace with real provider (e.g., nodemailer, SendGrid) for production.
module.exports = async function sendEmail({ email, subject, message }) {
  console.log('Mock email sent:', { to: email, subject, message });
  return true;
};
