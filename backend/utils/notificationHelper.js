const Notification = require('../models/Notification');

/**
 * Create a persistent notification for admins
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} type - Notification type (info, alert, success, warning)
 * @param {string} recipient - Optional recipient ID (currently defaults to all admins)
 */
const createAdminNotification = async (title, message, type = 'info', recipient = null, req = null) => {
    try {
        const notif = await Notification.create({
            title,
            message,
            type,
            recipient,
            createdAt: new Date()
        });
        console.log(`Admin Notification Created: ${title}`);

        // Emit socket event if io is available
        if (req && req.app && req.app.get('io')) {
            req.app.get('io').emit('newAdminNotification', notif);
        }
    } catch (err) {
        console.error('Error creating admin notification:', err);
    }
};

module.exports = { createAdminNotification };
