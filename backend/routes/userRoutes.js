const express = require('express');
const router = express.Router();
const { getUserById, uploadAvatar, uploadFile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);
router.post('/upload', protect, upload.single('file'), uploadFile);
router.get('/:id', getUserById);

module.exports = router;
