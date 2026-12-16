const mongoose = require('mongoose');

const deliverableSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileUrl: { type: String, default: '' },
  notes: { type: String, default: '' },
  submittedAt: { type: Date, default: Date.now }
});

const timelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const projectSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service'
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Project description is required']
    },
    tier: {
      type: String,
      enum: ['basic', 'standard', 'premium', 'custom'],
      default: 'standard'
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: 5
    },
    deliveryDays: {
      type: Number,
      default: 7
    },
    deadline: {
      type: Date
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'],
      default: 'pending'
    },
    requirements: {
      type: String,
      default: ''
    },
    deliverables: [deliverableSchema],
    timeline: [timelineSchema],
    isReviewed: {
      type: Boolean,
      default: false
    },
    completionConfirmedByClient: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

projectSchema.index({ client: 1, status: 1 });
projectSchema.index({ freelancer: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
