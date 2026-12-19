const User = require('../models/User');

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload avatar
// @route   POST /api/users/avatar
// @access  Private
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file.' });
    }

    if (!req.file.filename) {
      return res.status(503).json({
        success: false,
        message: 'Persistent file storage is not configured on this serverless deployment yet. Please configure cloud storage (e.g., Vercel Blob).'
      });
    }

    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarUrl },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully.',
      avatar: avatarUrl,
      user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload general file (service cover, portfolio image, deliverable)
// @route   POST /api/users/upload
// @access  Private
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a file to upload.' });
    }

    if (!req.file.filename) {
      return res.status(503).json({
        success: false,
        message: 'Persistent file storage is not configured on this serverless deployment yet. Please configure cloud storage (e.g., Vercel Blob).'
      });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    res.status(200).json({
      success: true,
      message: 'File uploaded successfully.',
      url: fileUrl,
      filename: req.file.originalname
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUserById,
  uploadAvatar,
  uploadFile
};
