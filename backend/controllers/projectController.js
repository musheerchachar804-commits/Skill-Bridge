const Project = require('../models/Project');
const Notification = require('../models/Notification');
const Service = require('../models/Service');
const FreelancerProfile = require('../models/FreelancerProfile');
const { getIO } = require('../sockets/socketHandler');

// Helper to send real-time notification
const sendNotification = async ({ recipient, sender, type, title, message, link }) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      link
    });

    try {
      const io = getIO();
      if (io) {
        io.to(`user_${recipient}`).emit('new_notification', notification);
      }
    } catch (socketErr) {
      // Socket not yet initialized or offline
    }

    return notification;
  } catch (err) {
    console.error('Error sending notification:', err.message);
  }
};

// @desc    Client creates project request
// @route   POST /api/projects
// @access  Private (Client)
const createProjectRequest = async (req, res, next) => {
  try {
    const { freelancerId, serviceId, title, description, tier, budget, deliveryDays, requirements } = req.body;

    if (!freelancerId) {
      return res.status(400).json({ success: false, message: 'Freelancer ID is required.' });
    }

    if (freelancerId.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot request a project from yourself.' });
    }

    const calculatedDeadline = new Date();
    calculatedDeadline.setDate(calculatedDeadline.getDate() + (Number(deliveryDays) || 7));

    const project = await Project.create({
      client: req.user.id,
      freelancer: freelancerId,
      service: serviceId || null,
      title,
      description,
      tier: tier || 'standard',
      budget: Number(budget),
      deliveryDays: Number(deliveryDays) || 7,
      deadline: calculatedDeadline,
      status: 'pending',
      requirements: requirements || '',
      timeline: [
        {
          status: 'pending',
          note: `Project request created by client ${req.user.name}.`,
          updatedAt: new Date(),
          updatedBy: req.user.id
        }
      ]
    });

    // Send notification to freelancer
    await sendNotification({
      recipient: freelancerId,
      sender: req.user.id,
      type: 'request_created',
      title: 'New Project Request',
      message: `${req.user.name} submitted a project request: "${title}" ($${budget})`,
      link: `/freelancer/requests`
    });

    res.status(201).json({
      success: true,
      message: 'Project request submitted successfully.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get client projects (with filters for status: pending, in_progress, completed)
// @route   GET /api/projects/client
// @access  Private (Client)
const getClientProjects = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { client: req.user.id };

    if (status) {
      if (status === 'active') {
        query.status = { $in: ['accepted', 'in_progress'] };
      } else {
        query.status = status;
      }
    }

    const projects = await Project.find(query)
      .populate('freelancer', 'name email avatar phone location')
      .populate('service', 'title coverImage startingPrice')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: projects
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get freelancer projects (incoming requests, active, completed)
// @route   GET /api/projects/freelancer
// @access  Private (Freelancer)
const getFreelancerProjects = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { freelancer: req.user.id };

    if (status) {
      if (status === 'active') {
        query.status = { $in: ['accepted', 'in_progress'] };
      } else {
        query.status = status;
      }
    }

    const projects = await Project.find(query)
      .populate('client', 'name email avatar phone location')
      .populate('service', 'title coverImage startingPrice')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: projects
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single project details
// @route   GET /api/projects/:id
// @access  Private (Participants or Admin)
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email avatar phone location')
      .populate('freelancer', 'name email avatar phone location')
      .populate('service', 'title coverImage startingPrice')
      .populate('timeline.updatedBy', 'name role avatar');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isClient = project.client._id.toString() === req.user.id;
    const isFreelancer = project.freelancer._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isFreelancer && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this project.' });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Freelancer accepts project request
// @route   PUT /api/projects/:id/accept
// @access  Private (Freelancer)
const acceptProjectRequest = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (project.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Cannot accept project currently in '${project.status}' status.` });
    }

    project.status = 'in_progress';
    project.timeline.push({
      status: 'in_progress',
      note: 'Freelancer accepted project request and started working.',
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await project.save();

    await sendNotification({
      recipient: project.client,
      sender: req.user.id,
      type: 'request_accepted',
      title: 'Project Request Accepted!',
      message: `${req.user.name} accepted your project request for "${project.title}". Work is now in progress.`,
      link: `/client/projects/active`
    });

    res.status(200).json({
      success: true,
      message: 'Project request accepted. Work is now In Progress.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Freelancer rejects project request
// @route   PUT /api/projects/:id/reject
// @access  Private (Freelancer)
const rejectProjectRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (project.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending requests can be rejected.' });
    }

    project.status = 'rejected';
    project.timeline.push({
      status: 'rejected',
      note: reason ? `Rejected with reason: ${reason}` : 'Freelancer declined the project request.',
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await project.save();

    await sendNotification({
      recipient: project.client,
      sender: req.user.id,
      type: 'request_rejected',
      title: 'Project Request Declined',
      message: `${req.user.name} was unable to accept your project request for "${project.title}".`,
      link: `/client/requests`
    });

    res.status(200).json({
      success: true,
      message: 'Project request declined.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update project progress / add deliverable / note
// @route   PUT /api/projects/:id/progress
// @access  Private (Freelancer or Client)
const updateProjectProgress = async (req, res, next) => {
  try {
    const { note, deliverableTitle, deliverableFileUrl, deliverableNotes } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isClient = project.client.toString() === req.user.id;
    const isFreelancer = project.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (!['accepted', 'in_progress'].includes(project.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update progress while project is in '${project.status}' status.`
      });
    }

    if (deliverableTitle) {
      project.deliverables.push({
        title: deliverableTitle,
        fileUrl: deliverableFileUrl || '',
        notes: deliverableNotes || '',
        submittedAt: new Date()
      });
    }

    if (note) {
      project.timeline.push({
        status: project.status,
        note,
        updatedAt: new Date(),
        updatedBy: req.user.id
      });
    }

    await project.save();

    // Notify other participant
    const recipient = isClient ? project.freelancer : project.client;
    await sendNotification({
      recipient,
      sender: req.user.id,
      type: 'project_status',
      title: 'Project Update',
      message: `${req.user.name} updated the project: "${project.title}".`,
      link: isClient ? `/freelancer/projects/active` : `/client/projects/active`
    });

    res.status(200).json({
      success: true,
      message: 'Project progress updated.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Freelancer marks project as completed
// @route   PUT /api/projects/:id/complete
// @access  Private (Freelancer)
const completeProject = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the assigned freelancer can complete the project.' });
    }

    if (!['accepted', 'in_progress'].includes(project.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot mark project completed from '${project.status}' status.`
      });
    }

    project.status = 'completed';
    project.completedAt = new Date();
    project.timeline.push({
      status: 'completed',
      note: notes || 'Freelancer submitted final deliverables and marked project as completed.',
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await project.save();

    // Increment freelancer profile completed count and earnings
    await FreelancerProfile.findOneAndUpdate(
      { user: req.user.id },
      {
        $inc: {
          completedProjectsCount: 1,
          earnings: project.budget
        }
      }
    );

    // If attached to a service, increment ordersCompleted
    if (project.service) {
      await Service.findByIdAndUpdate(project.service, {
        $inc: { ordersCompleted: 1 }
      });
    }

    await sendNotification({
      recipient: project.client,
      sender: req.user.id,
      type: 'project_completed',
      title: 'Project Completed!',
      message: `${req.user.name} marked "${project.title}" as completed. Please review and confirm.`,
      link: `/client/projects/completed`
    });

    res.status(200).json({
      success: true,
      message: 'Project marked as completed successfully.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Client confirms completion
// @route   PUT /api/projects/:id/confirm-completion
// @access  Private (Client)
const confirmCompletion = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the client can confirm completion.' });
    }

    if (project.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Project must be marked completed by the freelancer before client confirmation.'
      });
    }

    if (project.completionConfirmedByClient) {
      return res.status(400).json({
        success: false,
        message: 'Project completion has already been confirmed.'
      });
    }

    project.completionConfirmedByClient = true;
    project.timeline.push({
      status: 'completed',
      note: 'Client confirmed project completion and satisfied with delivery.',
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await project.save();

    await sendNotification({
      recipient: project.freelancer,
      sender: req.user.id,
      type: 'project_status',
      title: 'Completion Confirmed',
      message: `${req.user.name} confirmed the completion of "${project.title}".`,
      link: `/freelancer/projects/completed`
    });

    res.status(200).json({
      success: true,
      message: 'Completion confirmed. You can now leave a rating and review.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel project request
// @route   PUT /api/projects/:id/cancel
// @access  Private (Client or Freelancer)
const cancelProject = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isClient = project.client.toString() === req.user.id;
    const isFreelancer = project.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (['completed', 'rejected', 'cancelled'].includes(project.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a project in '${project.status}' status.` });
    }

    project.status = 'cancelled';
    project.timeline.push({
      status: 'cancelled',
      note: reason ? `Cancelled: ${reason}` : `Project was cancelled by ${req.user.name}.`,
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await project.save();

    const recipient = isClient ? project.freelancer : project.client;
    await sendNotification({
      recipient,
      sender: req.user.id,
      type: 'project_status',
      title: 'Project Cancelled',
      message: `${req.user.name} cancelled the project "${project.title}".`,
      link: isClient ? `/freelancer/requests` : `/client/requests`
    });

    res.status(200).json({
      success: true,
      message: 'Project cancelled successfully.',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
