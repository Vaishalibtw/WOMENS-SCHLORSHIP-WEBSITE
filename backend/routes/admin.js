const express = require('express');
const router = express.Router();
const {
    getStats,
    getUsers,
    getProviders,
    getAdmins,
    getSettings,
    updateSettings,
    createAdmin,
    deleteUser,
    updateProvider,
    deleteProvider,
    verifyProvider,
    deleteAdmin,
    toggleBlockUser,
    toggleBlockProvider,
    getRecentActivity,
    getAnnouncements,
    postAnnouncement,
    getNotifications,
    broadcastNotification,
    clearNotifications,
    getUserDetails
} = require('../controllers/adminController');

const { protect, authorize } = require('../middleware/auth');

// Public route for marquee
router.get('/settings', getSettings);

// Protected routes
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/recent-activity', getRecentActivity);
router.get('/users', getUsers);
router.get('/users/:id/details', getUserDetails);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/block', toggleBlockUser);

router.get('/providers', getProviders);
router.put('/providers/:id', updateProvider);
router.delete('/providers/:id', deleteProvider);
router.put('/providers/:id/verify', verifyProvider);
router.put('/providers/:id/block', toggleBlockProvider);

router.get('/admins', getAdmins);
router.delete('/admins/:id', deleteAdmin);

router.put('/settings', updateSettings);
router.post('/create', createAdmin);

router.get('/announcements', getAnnouncements);
router.post('/announcements', postAnnouncement);

router.get('/notifications', getNotifications);
router.post('/broadcast', broadcastNotification);
router.delete('/notifications', clearNotifications);

module.exports = router;
