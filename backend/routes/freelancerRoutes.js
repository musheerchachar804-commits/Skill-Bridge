const express = require('express');
const router = express.Router();
const {
  getAllFreelancers,
  getFreelancerById,
  updateMyProfile,
  addPortfolioItem,
  deletePortfolioItem
} = require('../controllers/freelancerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getAllFreelancers);
router.get('/:id', getFreelancerById);

router.put('/profile', protect, authorize('freelancer'), updateMyProfile);
router.post('/portfolio', protect, authorize('freelancer'), addPortfolioItem);
router.delete('/portfolio/:itemId', protect, authorize('freelancer'), deletePortfolioItem);

module.exports = router;
