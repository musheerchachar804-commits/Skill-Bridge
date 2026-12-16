const FreelancerProfile = require('../models/FreelancerProfile');
const User = require('../models/User');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Review = require('../models/Review');

// @desc    Get all freelancers with search, filters, sorting & pagination
// @route   GET /api/freelancers
// @access  Public
const getAllFreelancers = async (req, res, next) => {
  try {
    const {
      search,
      category,
      skill,
      location,
      minRate,
      maxRate,
      sort,
      page = 1,
      limit = 9
    } = req.query;

    const query = {};

    // Category filter (accepts ObjectId or category slug)
    if (category) {
      if (/^[0-9a-fA-F]{24}$/.test(category)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          return res.status(200).json({
            success: true,
            data: [],
            pagination: { total: 0, page: 1, limit: 9, totalPages: 0 }
          });
        }
      }
    }

    // Skill filter
    if (skill) {
      query.skills = { $in: [new RegExp(skill, 'i')] };
    }

    // Hourly rate range filter
    if (minRate || maxRate) {
      query.hourlyRate = {};
      if (minRate) query.hourlyRate.$gte = Number(minRate);
      if (maxRate) query.hourlyRate.$lte = Number(maxRate);
    }

    // Location / City filter
    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }

    // Sorting
    let sortOption = { rating: -1, reviewsCount: -1 };
    if (sort === 'rate_asc') sortOption = { hourlyRate: 1 };
    else if (sort === 'rate_desc') sortOption = { hourlyRate: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, reviewsCount: -1 };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Build population and matching for user name / bio
    let userFilter = { status: 'active' };
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      userFilter.$or = [
        { name: searchRegex },
        { bio: searchRegex }
      ];
    }

    // Find users matching search if search provided
    let matchingUserIds = null;
    if (search) {
      const users = await User.find(userFilter).select('_id');
      matchingUserIds = users.map(u => u._id);
      
      query.$or = [
        { user: { $in: matchingUserIds } },
        { title: new RegExp(search, 'i') },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const total = await FreelancerProfile.countDocuments(query);
    const freelancers = await FreelancerProfile.find(query)
      .populate('user', 'name email avatar location phone bio status createdAt')
      .populate('category', 'name slug icon')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: freelancers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single freelancer profile by ID or user ID
// @route   GET /api/freelancers/:id
// @access  Public
const getFreelancerById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let profile = await FreelancerProfile.findById(id)
      .populate('user', 'name email avatar location phone bio status createdAt')
      .populate('category', 'name slug icon');

    // If not found by profile ID, try finding by user ID
    if (!profile) {
      profile = await FreelancerProfile.findOne({ user: id })
        .populate('user', 'name email avatar location phone bio status createdAt')
        .populate('category', 'name slug icon');
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Freelancer profile not found.'
      });
    }

    // Also fetch their active services and reviews
    const services = await Service.find({ freelancer: profile.user._id, status: 'active' })
      .populate('category', 'name slug icon');

    const reviews = await Review.find({ freelancer: profile.user._id })
      .populate('client', 'name avatar location')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        profile,
        services,
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update current freelancer's profile
// @route   PUT /api/freelancers/profile
// @access  Private (Freelancer)
const updateMyProfile = async (req, res, next) => {
  try {
    const {
      title,
      hourlyRate,
      skills,
      category,
      experienceLevel,
      languages,
      overview,
      city,
      country,
      isAvailable
    } = req.body;

    let profile = await FreelancerProfile.findOne({ user: req.user.id });

    const updateData = {};
    if (title) updateData.title = title;
    if (hourlyRate) updateData.hourlyRate = Number(hourlyRate);
    if (skills) {
      updateData.skills = Array.isArray(skills)
        ? skills
        : skills.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (category) updateData.category = category;
    if (experienceLevel) updateData.experienceLevel = experienceLevel;
    if (languages) {
      updateData.languages = Array.isArray(languages)
        ? languages
        : languages.split(',').map(l => l.trim()).filter(Boolean);
    }
    if (overview) updateData.overview = overview;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
    if (city || country) {
      updateData.location = {
        city: city || profile?.location?.city || '',
        country: country || profile?.location?.country || ''
      };
    }

    if (!profile) {
      profile = await FreelancerProfile.create({
        user: req.user.id,
        ...updateData
      });
    } else {
      profile = await FreelancerProfile.findOneAndUpdate(
        { user: req.user.id },
        updateData,
        { new: true, runValidators: true }
      ).populate('category');
    }

    res.status(200).json({
      success: true,
      message: 'Freelancer profile updated successfully.',
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add portfolio item
// @route   POST /api/freelancers/portfolio
// @access  Private (Freelancer)
const addPortfolioItem = async (req, res, next) => {
  try {
    const { title, description, projectUrl, image, technologies } = req.body;

    const profile = await FreelancerProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Freelancer profile not found.'
      });
    }

    const techArray = Array.isArray(technologies)
      ? technologies
      : (technologies ? technologies.split(',').map(t => t.trim()) : []);

    profile.portfolio.push({
      title,
      description,
      projectUrl,
      image: image || '',
      technologies: techArray
    });

    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Portfolio item added successfully.',
      data: profile.portfolio
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete portfolio item
// @route   DELETE /api/freelancers/portfolio/:itemId
// @access  Private (Freelancer)
const deletePortfolioItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const profile = await FreelancerProfile.findOne({ user: req.user.id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Freelancer profile not found.'
      });
    }

    profile.portfolio = profile.portfolio.filter(item => item._id.toString() !== itemId);
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Portfolio item deleted successfully.',
      data: profile.portfolio
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllFreelancers,
  getFreelancerById,
  updateMyProfile,
  addPortfolioItem,
  deletePortfolioItem
};
