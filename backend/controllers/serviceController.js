const Service = require('../models/Service');
const FreelancerProfile = require('../models/FreelancerProfile');
const Category = require('../models/Category');
const User = require('../models/User');
const Review = require('../models/Review');

// @desc    Get all active services with search, filtering, sorting, pagination
// @route   GET /api/services
// @access  Public
const getAllServices = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      rating,
      location,
      sort,
      page = 1,
      limit = 9
    } = req.query;

    const query = { status: 'active' };

    // Search keyword in title, description, tags, or freelancer name
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const matchingUsers = await User.find({ name: searchRegex, status: 'active' }).select('_id');
      const matchingUserIds = matchingUsers.map((u) => u._id);

      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } },
        ...(matchingUserIds.length > 0 ? [{ freelancer: { $in: matchingUserIds } }] : [])
      ];
    }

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

    // Price range
    if (minPrice || maxPrice) {
      query.startingPrice = {};
      if (minPrice) query.startingPrice.$gte = Number(minPrice);
      if (maxPrice) query.startingPrice.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Location filter
    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { startingPrice: 1 };
    else if (sort === 'price_desc') sortOption = { startingPrice: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, reviewsCount: -1 };
    else if (sort === 'orders') sortOption = { ordersCompleted: -1 };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .populate('freelancer', 'name email avatar location')
      .populate('category', 'name slug icon')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: services,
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

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('freelancer', 'name email avatar location bio createdAt')
      .populate('category', 'name slug icon');

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    // Fetch freelancer profile for extra credentials
    const freelancerProfile = await FreelancerProfile.findOne({ user: service.freelancer._id });

    // Fetch reviews for this service
    const reviews = await Review.find({ service: service._id })
      .populate('client', 'name avatar location')
      .sort({ createdAt: -1 })
      .limit(10);

    // Fetch related services in the same category
    const relatedServices = await Service.find({
      category: service.category._id,
      _id: { $ne: service._id },
      status: 'active'
    })
      .populate('freelancer', 'name avatar')
      .limit(3);

    res.status(200).json({
      success: true,
      data: {
        service,
        freelancerProfile,
        reviews,
        relatedServices
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current freelancer's services
// @route   GET /api/services/my-services
// @access  Private (Freelancer)
const getMyServices = async (req, res, next) => {
  try {
    const services = await Service.find({ freelancer: req.user.id })
      .populate('category', 'name slug icon')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: services
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private (Freelancer)
const createService = async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      tags,
      pricing,
      startingPrice,
      images,
      coverImage,
      location
    } = req.body;

    const tagsArray = Array.isArray(tags)
      ? tags
      : (tags ? tags.split(',').map(t => t.trim()) : []);

    const calcStartingPrice = startingPrice || (pricing?.basic?.price ? Number(pricing.basic.price) : 25);

    const service = await Service.create({
      freelancer: req.user.id,
      category,
      title,
      description,
      tags: tagsArray,
      pricing: pricing || {
        basic: { price: calcStartingPrice, deliveryDays: 3, revisions: 1, description: 'Basic tier deliverables', features: ['Core delivery'] }
      },
      startingPrice: calcStartingPrice,
      images: Array.isArray(images) ? images : [],
      coverImage: coverImage || (images && images[0]) || '',
      location: location || { city: req.user.location?.city || '', remoteAllowed: true }
    });

    const populated = await Service.findById(service._id)
      .populate('category', 'name slug icon')
      .populate('freelancer', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Service published successfully.',
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Freelancer / Owner or Admin)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    if (service.freelancer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this service.'
      });
    }

    const {
      title,
      category,
      description,
      tags,
      pricing,
      startingPrice,
      images,
      coverImage,
      status,
      location
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (category) updateData.category = category;
    if (description) updateData.description = description;
    if (tags) {
      updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    }
    if (pricing) updateData.pricing = pricing;
    if (startingPrice) updateData.startingPrice = Number(startingPrice);
    else if (pricing?.basic?.price) updateData.startingPrice = Number(pricing.basic.price);
    if (images) updateData.images = Array.isArray(images) ? images : [images];
    if (coverImage) updateData.coverImage = coverImage;
    if (status) updateData.status = status;
    if (location) updateData.location = location;

    const updated = await Service.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    })
      .populate('category', 'name slug icon')
      .populate('freelancer', 'name email avatar');

    res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Freelancer / Owner or Admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    if (service.freelancer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this service.'
      });
    }

    await Service.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  getMyServices,
  createService,
  updateService,
  deleteService
};
