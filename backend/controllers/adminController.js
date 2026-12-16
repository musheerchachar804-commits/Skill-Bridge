const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const Service = require('../models/Service');
const Project = require('../models/Project');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Report = require('../models/Report');

// @desc    Get complete admin analytics and KPI stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalFreelancers = await User.countDocuments({ role: 'freelancer' });
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalServices = await Service.countDocuments();
    const totalProjects = await Project.countDocuments();
    const pendingProjects = await Project.countDocuments({ status: 'pending' });
    const activeProjects = await Project.countDocuments({ status: { $in: ['accepted', 'in_progress'] } });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const rejectedProjects = await Project.countDocuments({ status: 'rejected' });
    const cancelledProjects = await Project.countDocuments({ status: 'cancelled' });
    const totalReviews = await Review.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const totalReports = await Report.countDocuments();

    // Calculate total platform volume / revenue from completed projects
    const revenueAgg = await Project.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalBudget: { $sum: '$budget' } } }
    ]);
    const totalPlatformVolume = revenueAgg[0]?.totalBudget || 0;

    // Monthly projects aggregation for analytics chart
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyProjects = await Project.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          volume: { $sum: '$budget' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Category distribution
    const categoryDistribution = await Service.aggregate([
      {
        $group: {
          _id: '$category',
          serviceCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $project: {
          name: '$categoryInfo.name',
          count: '$serviceCount'
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Recent activity (latest 5 projects, latest 5 users)
    const recentProjects = await Project.find()
      .populate('client', 'name avatar')
      .populate('freelancer', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('name email role status createdAt avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    const topFreelancers = await FreelancerProfile.find()
      .populate('user', 'name email avatar')
      .sort({ earnings: -1, rating: -1 })
      .limit(5);

    const projectStatusBreakdown = [
      { status: 'Pending', count: pendingProjects },
      { status: 'Active', count: activeProjects },
      { status: 'Completed', count: completedProjects },
      { status: 'Rejected', count: rejectedProjects },
      { status: 'Cancelled', count: cancelledProjects }
    ];

    res.status(200).json({
      success: true,
      data: {
        counts: {
          totalUsers,
          totalFreelancers,
          totalClients,
          totalServices,
          totalProjects,
          pendingProjects,
          activeProjects,
          completedProjects,
          rejectedProjects,
          cancelledProjects,
          totalReviews,
          pendingReports,
          totalReports,
          totalPlatformVolume
        },
        monthlyProjects,
        categoryDistribution,
        projectStatusBreakdown,
        topFreelancers,
        recentProjects,
        recentUsers
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users (search, role, status, pagination)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    if (role) query.role = role;
    if (status) query.status = status;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: users,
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

// @desc    Block or activate user account
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot modify administrator status.' });
    }

    user.status = status === 'blocked' ? 'blocked' : 'active';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account has been ${user.status === 'blocked' ? 'blocked' : 'activated'}.`,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all services for admin management
// @route   GET /api/admin/services
// @access  Private (Admin)
const getAllAdminServices = async (req, res, next) => {
  try {
    const { search, status, category, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.title = new RegExp(search, 'i');
    }
    if (status) query.status = status;
    if (category) query.category = category;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .populate('freelancer', 'name email avatar')
      .populate('category', 'name slug icon')
      .sort({ createdAt: -1 })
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

// @desc    Toggle service status (active / paused / under_review)
// @route   PUT /api/admin/services/:id/status
// @access  Private (Admin)
const toggleServiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('freelancer', 'name email')
      .populate('category', 'name');

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Service status updated to ${status}.`,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all projects for admin
// @route   GET /api/admin/projects
// @access  Private (Admin)
const getAllAdminProjects = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (search) query.title = new RegExp(search, 'i');

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await Project.countDocuments(query);
    const projects = await Project.find(query)
      .populate('client', 'name email avatar')
      .populate('freelancer', 'name email avatar')
      .populate('service', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: projects,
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

module.exports = {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  getAllAdminServices,
  toggleServiceStatus,
  getAllAdminProjects
};
