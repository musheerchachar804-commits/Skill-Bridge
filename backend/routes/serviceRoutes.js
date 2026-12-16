const express = require('express');
const router = express.Router();
const {
  getAllServices,
  getServiceById,
  getMyServices,
  createService,
  updateService,
  deleteService
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getAllServices);
router.get('/my-services', protect, authorize('freelancer'), getMyServices);
router.get('/:id', getServiceById);

router.post('/', protect, authorize('freelancer'), createService);
router.put('/:id', protect, updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;
