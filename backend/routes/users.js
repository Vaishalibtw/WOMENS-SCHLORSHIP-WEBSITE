const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    updateProfile,
    getProfile,
    uploadProfilePicture,
    uploadDocument,
    removeDocument,
    removeProfilePicture,
    getNotifications,
    markNotificationRead,
    getProvidersList
} = require('../controllers/userController');
const upload = require('../utils/upload');

router.get('/me', protect, getProfile);
router.put('/update-profile', protect, updateProfile);
router.post('/upload-avatar', protect, upload.single('avatar'), uploadProfilePicture);
router.delete('/remove-avatar', protect, removeProfilePicture);
router.post('/upload-document', protect, upload.single('document'), uploadDocument);
router.delete('/remove-document', protect, removeDocument);

// Notification routes
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

// Provider list for queries
router.get('/providers', protect, getProvidersList);

module.exports = router;
