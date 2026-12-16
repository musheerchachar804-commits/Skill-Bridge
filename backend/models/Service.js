const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  price: { type: Number, required: true, min: 5 },
  deliveryDays: { type: Number, required: true, min: 1 },
  revisions: { type: Number, default: 2 },
  features: [{ type: String }],
  description: { type: String, default: '' }
});

const serviceSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a service title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description'],
      maxlength: [4000, 'Description cannot exceed 4000 characters']
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    pricing: {
      basic: packageSchema,
      standard: packageSchema,
      premium: packageSchema
    },
    startingPrice: {
      type: Number,
      required: true,
      min: 5
    },
    images: [
      {
        type: String
      }
    ],
    coverImage: {
      type: String,
      default: ''
    },
    location: {
      city: { type: String, default: '' },
      remoteAllowed: { type: Boolean, default: true }
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'under_review'],
      default: 'active'
    },
    rating: {
      type: Number,
      default: 5.0
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    ordersCompleted: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

serviceSchema.index({ title: 'text', description: 'text', tags: 'text' });
serviceSchema.index({ startingPrice: 1 });
serviceSchema.index({ category: 1 });
serviceSchema.index({ freelancer: 1 });
serviceSchema.index({ status: 1 });

module.exports = mongoose.model('Service', serviceSchema);
