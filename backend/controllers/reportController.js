const Report = require('../models/Report');

// @desc    Submit a report
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res, next) => {
  try {
    const { targetType, targetUser, targetService, reason, details } = req.body;

    if (!targetType || !reason) {
      return res.status(400).json({ success: false, message: 'Target type and reason are required.' });
    }

    const report = await Report.create({
      reporter: req.user.id,
      targetType,
      targetUser: targetUser || null,
      targetService: targetService || null,
      reason,
      details: details || ''
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted for administrator review. Thank you for keeping SkillBridge safe.',
      data: report
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all reports (Admin)
// @route   GET /api/reports
// @access  Private (Admin)
const getReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const reports = await Report.find(query)
      .populate('reporter', 'name email')
      .populate('targetUser', 'name email role status')
      .populate('targetService', 'title startingPrice status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reports
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update report status (Admin)
// @route   PUT /api/reports/:id
// @access  Private (Admin)
const updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true, runValidators: true }
    );

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Report updated successfully.',
      data: report
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReport,
  getReports,
  updateReportStatus
};
