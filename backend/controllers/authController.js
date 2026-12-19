const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const { sendTokenResponse, getCookieOptions } = require('../utils/helpers');

// @desc    Register new user (client or freelancer)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, city, country, title, hourlyRate, skills, overview } = req.body;

    // Security check: Never allow self-registration as admin
    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator accounts cannot be self-registered.'
      });
    }

    const assignedRole = role === 'freelancer' ? 'freelancer' : 'client';

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: assignedRole,
      phone: phone || '',
      location: {
        city: city || 'New York',
        country: country || 'United States'
      }
    });

    // If registered as freelancer, create initial FreelancerProfile
    if (assignedRole === 'freelancer') {
      const skillsArray = Array.isArray(skills)
        ? skills
        : (skills ? skills.split(',').map(s => s.trim()) : ['Freelancer']);

      await FreelancerProfile.create({
        user: user._id,
        title: title || 'Professional Service Provider',
        hourlyRate: Number(hourlyRate) || 30,
        skills: skillsArray,
        overview: overview || 'Experienced professional offering high quality services on SkillBridge.',
        location: {
          city: city || 'New York',
          country: country || 'United States'
        }
      });
    }

    sendTokenResponse(user, 201, res, 'Account registered successfully.');
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated or blocked by an administrator.'
      });
    }

    sendTokenResponse(user, 200, res, 'Logged in successfully.');
  } catch (err) {
    next(err);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logout = async (req, res) => {
  res.cookie('token', 'none', getCookieOptions({
    expires: new Date(Date.now() + 5 * 1000)
  }));

  res.status(200).json({
    success: true,
    message: 'User logged out successfully.'
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let freelancerProfile = null;

    if (user.role === 'freelancer') {
      freelancerProfile = await FreelancerProfile.findOne({ user: user._id }).populate('category');
    }

    res.status(200).json({
      success: true,
      user,
      freelancerProfile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update profile details
// @route   PUT /api/auth/update-profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, city, country, address, avatar } = req.body;
    
    const fieldsToUpdate = {};
    if (name) fieldsToUpdate.name = name;
    if (phone !== undefined) fieldsToUpdate.phone = phone;
    if (bio !== undefined) fieldsToUpdate.bio = bio;
    if (avatar !== undefined) fieldsToUpdate.avatar = avatar;
    if (city || country || address) {
      fieldsToUpdate.location = {
        city: city !== undefined ? city : req.user.location?.city || '',
        country: country !== undefined ? country : req.user.location?.country || '',
        address: address !== undefined ? address : req.user.location?.address || ''
      };
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password.'
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    user.password = newPassword;
    await user.save();

    sendTokenResponse(user, 200, res, 'Password updated successfully.');
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot password request
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'There is no user registered with this email address.'
      });
    }

    // In a live environment, an email reset token would be emailed
    res.status(200).json({
      success: true,
      message: 'Password reset link has been dispatched to your email address.'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  updatePassword,
  forgotPassword
};
