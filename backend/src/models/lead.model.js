const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    majorCode: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    majorName: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'enrolled'],
      default: 'new',
      index: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    portalSyncKey: {
      type: String,
      trim: true,
      default: 'tt_admin_leads_2026',
    },
  },
  {
    timestamps: true,
    collection: 'leads',
  }
);

leadSchema.index({ email: 1, majorCode: 1, submittedAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);
