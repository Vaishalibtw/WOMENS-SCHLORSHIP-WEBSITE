const nodemailer = require('nodemailer');
require('dotenv').config();

// Create the transporter with standard Gmail settings
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use SSL/TLS
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : ''
    },
    tls: {
        // Do not fail on invalid certificates (helpful for some local environments)
        rejectUnauthorized: false
    }
});

// Verify connection on startup
transporter.verify((error) => {
    if (error) {
        console.error('SMTP Connection Failure:', error.message);
    } else {
        console.log('Successfully connected to Gmail SMTP server');
    }
});

/**
 * Send email common function
 */
const sendEmail = async (options) => {
    try {
        const mailOptions = {
            from: `"${process.env.FROM_NAME || 'Scholarship Finder'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
            to: options.email,
            subject: options.subject,
            html: options.html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email successfully sent:', info.messageId);
        return info;
    } catch (error) {
        console.error('Email Delivery Error:', error.message);
        throw error;
    }
};

/**
 * Password Reset Template
 */
const sendPasswordResetEmail = async (email, resetToken, userName) => {
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #9c27b0;">Password Reset Request</h2>
            <p>Hi ${userName},</p>
            <p>We received a request to reset your password for the Womens Scholarship Finder.</p>
            <p>Please click the button below to set a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #9c27b0; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            <p style="margin-top: 20px; font-size: 12px; color: #666;">This link will expire in 10 minutes.</p>
        </div>
    `;
    return await sendEmail({ email, subject: 'Reset Your Password', html });
};

/**
 * Scholarship Status Template
 */
const sendScholarshipStatusEmail = async (email, userName, scholarshipTitle, status, providerName) => {
    const statusText = status.charAt(0).toUpperCase() + status.slice(1);
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #333;">Scholarship Application Update</h2>
            <p>Dear ${userName},</p>
            <p>Your application for <strong>${scholarshipTitle}</strong> has been updated to:</p>
            <p style="font-size: 18px; font-weight: bold; color: #2196f3;">${statusText}</p>
            <p>Provider: ${providerName}</p>
            <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/dashboard" style="display: inline-block; padding: 10px 20px; background-color: #333; color: white; text-decoration: none; border-radius: 5px;">Go to Dashboard</a>
        </div>
    `;
    return await sendEmail({ email, subject: `Scholarship Status: ${statusText}`, html });
};

module.exports = { sendEmail, sendPasswordResetEmail, sendScholarshipStatusEmail };
