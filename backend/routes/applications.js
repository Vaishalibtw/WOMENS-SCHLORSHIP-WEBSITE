const express = require('express');
const router = express.Router();
const {
    submitApplication,
    getProviderApplications,
    updateApplicationStatus,
    getMyApplications,
    clearMyApplications,
    deleteApplication,
    getScholarshipApplications
} = require('../controllers/applicationController');

const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/submit', authorize('user'), submitApplication);
router.get('/my', authorize('user'), getMyApplications);
router.delete('/clear-history', authorize('user'), clearMyApplications);
router.delete('/:id', authorize('user'), deleteApplication);
router.get('/provider', authorize('provider'), getProviderApplications);
router.get('/scholarship/:scholarshipId', authorize('admin'), getScholarshipApplications);
router.put('/:id/status', authorize('provider'), updateApplicationStatus);

module.exports = router;
