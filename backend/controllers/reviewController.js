const Review = require('../models/Review');
const Project = require('../models/Project');
const FreelancerProfile = require('../models/FreelancerProfile');
const Service = require('../models/Service');
const Notification = require('../models/Notification');
const { getIO } = require('../sockets/socketHandler');

// @desc    Client leaves review for completed project
// @route   POST /api/reviews
// @access  Private (Client)
const createReview = async (req, res, next) => {
  try {
    const { projectId, rating, comment } = req.body;

    if (!projectId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Project ID, rating, and comment are required.' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the client can leave a review.' });
    }

    if (project.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Review can only be submitted for completed projects.' });
    }

    const existingReview = await Review.findOne({ project: projectId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'A review has already been submitted for this project.' });
    }

    const review = await Review.create({
      project: projectId,
      client: req.user.id,
      freelancer: project.freelancer,
      service: project.service || null,
      rating: Number(rating),
      comment
    });

    // Mark project as reviewed
    project.isReviewed = true;
    await project.save();

    // Recalculate freelancer rating
    const allFreelancerReviews = await Review.find({ freelancer: project.freelancer });
    const totalRating = allFreelancerReviews.reduce((acc, item) => acc + item.rating, 0);
    const avgRating = Number((totalRating / allFreelancerReviews.length).toFixed(1));

    await FreelancerProfile.findOneAndUpdate(
      { user: project.freelancer },
      {
        rating: avgRating,
        reviewsCount: allFreelancerReviews.length
      }
    );

    // If attached to a service, recalculate service rating
    if (project.service) {
      const allServiceReviews = await Review.find({ service: project.service });
      const serviceTotal = allServiceReviews.reduce((acc, item) => acc + item.rating, 0);
      const serviceAvg = Number((serviceTotal / allServiceReviews.length).toFixed(1));

      await Service.findByIdAndUpdate(project.service, {
        rating: serviceAvg,
        reviewsCount: allServiceReviews.length
      });
    }

    // Send notification to freelancer
    const notification = await Notification.create({
      recipient: project.freelancer,
      sender: req.user.id,
      type: 'new_review',
      title: 'New Review Received!',
      message: `${req.user.name} rated you ${rating} stars for "${project.title}": "${comment.substring(0, 50)}..."`,
      link: '/freelancer/reviews'
    });

    try {
      const io = getIO();
      if (io) {
        io.to(`user_${project.freelancer}`).emit('new_notification', notification);
      }
    } catch (e) {}

    const populatedReview = await Review.findById(review._id)
      .populate('client', 'name avatar location')
      .populate('project', 'title');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. Thank you for your feedback!',
      data: populatedReview
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews submitted by logged-in client
// @route   GET /api/reviews/my-reviews
// @access  Private (Client)
const getMyClientReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ client: req.user.id })
      .populate('freelancer', 'name avatar email')
      .populate('project', 'title budget completedAt')
      .populate('service', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a freelancer
// @route   GET /api/reviews/freelancer/:freelancerId
// @access  Public
const getFreelancerReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ freelancer: req.params.freelancerId })
      .populate('client', 'name avatar location')
      .populate('project', 'title completedAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Freelancer replies to a review
// @route   PUT /api/reviews/:id/reply
// @access  Private (Freelancer)
const replyToReview = async (req, res, next) => {
  try {
    const { response } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    if (review.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the reviewed freelancer can reply.' });
    }

    review.response = response;
    await review.save();

    res.status(200).json({
      success: true,
      message: 'Response posted successfully.',
      data: review
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReview,
  getMyClientReviews,
  getFreelancerReviews,
  replyToReview
};
