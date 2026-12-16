const express = require('express');
const router = express.Router();
const {
  createProjectRequest,
  getClientProjects,
  getFreelancerProjects,
  getProjectById,
  acceptProjectRequest,
  rejectProjectRequest,
  updateProjectProgress,
  completeProject,
  confirmCompletion,
  cancelProject
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('client'), createProjectRequest);
router.get('/client', protect, authorize('client'), getClientProjects);
router.get('/freelancer', protect, authorize('freelancer'), getFreelancerProjects);
router.get('/:id', protect, getProjectById);

router.put('/:id/accept', protect, authorize('freelancer'), acceptProjectRequest);
router.put('/:id/reject', protect, authorize('freelancer'), rejectProjectRequest);
router.put('/:id/progress', protect, updateProjectProgress);
router.put('/:id/complete', protect, authorize('freelancer'), completeProject);
router.put('/:id/confirm-completion', protect, authorize('client'), confirmCompletion);
router.put('/:id/cancel', protect, cancelProject);

module.exports = router;
