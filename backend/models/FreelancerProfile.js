const mongoose = require('mongoose');

const portfolioItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  projectUrl: { type: String, default: '' },
  image: { type: String, default: '' },
  technologies: [{ type: String }],
  completedAt: { type: Date, default: Date.now }
});

const freelancerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a professional title'],
      trim: true
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Please provide an hourly rate'],
      min: [5, 'Hourly rate must be at least $5']
    },
    skills: [
      {
        type: String,
        trim: true
      }
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Intermediate', 'Expert'],
      default: 'Intermediate'
    },
    languages: [
      {
        type: String,
        default: 'English'
      }
    ],
    overview: {
      type: String,
      required: [true, 'Please provide a professional overview/bio'],
      maxlength: [2000, 'Overview cannot exceed 2000 characters']
    },
    portfolio: [portfolioItemSchema],
    education: [
      {
        degree: String,
        institution: String,
        year: Number
      }
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        year: Number
      }
    ],
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    completedProjectsCount: {
      type: Number,
      default: 0
    },
    earnings: {
      type: Number,
      default: 0
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    location: {
      city: { type: String, default: 'New York' },
      country: { type: String, default: 'USA' }
    }
  },
  {
    timestamps: true
  }
);

freelancerProfileSchema.index({ skills: 1 });
freelancerProfileSchema.index({ rating: -1 });
freelancerProfileSchema.index({ 'location.city': 1 });

module.exports = mongoose.model('FreelancerProfile', freelancerProfileSchema);
