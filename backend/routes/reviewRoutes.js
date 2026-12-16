const express = require('express');
const router = express.Router();
const {
  createReview,
  getMyClientReviews,
  getFreelancerReviews,
  replyToReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my-reviews', protect, authorize('client'), getMyClientReviews);
router.get('/freelancer/:freelancerId', getFreelancerReviews);
router.post('/', protect, authorize('client'), createReview);
router.put('/:id/reply', protect, authorize('freelancer'), replyToReview);

module.exports = router;
