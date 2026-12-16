const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  getAllAdminServices,
  toggleServiceStatus,
  getAllAdminProjects
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/services', getAllAdminServices);
router.put('/services/:id/status', toggleServiceStatus);
router.get('/projects', getAllAdminProjects);

module.exports = router;
