const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getScholarships,
  getScholarship,
  createScholarship,
  updateScholarship,
  deleteScholarship,
  getMyScholarships,
  updateScholarshipStatus,
  publishScholarship,
  getAllScholarshipsAdmin,
} = require('../controllers/scholarshipController');

router.get('/', getScholarships);
router.get('/my', protect, authorize('provider', 'admin'), getMyScholarships);
router.get('/admin/all', protect, authorize('admin'), getAllScholarshipsAdmin);
router.get('/:id', getScholarship);

router.post('/', protect, authorize('provider', 'admin'), createScholarship);
router.put('/:id', protect, authorize('provider', 'admin'), updateScholarship);
router.put('/:id/status', protect, authorize('admin'), updateScholarshipStatus);
router.put('/:id/publish', protect, authorize('provider', 'admin'), publishScholarship);
router.delete('/:id', protect, authorize('provider', 'admin'), deleteScholarship);

module.exports = router;
