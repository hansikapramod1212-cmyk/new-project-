const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
  referenceCode: {
    type: String,
    required: true,
    unique: true
  },
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint'
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'LKR'
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['requested', 'approved', 'rejected', 'processing', 'paid'],
    default: 'requested'
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedAt: Date,
  paymentChannel: String,
  notes: String
}, {
  timestamps: true
});

// Generate unique reference code
refundSchema.pre('validate', async function(next) {
  if (!this.referenceCode) {
    this.referenceCode = 'RF' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

// Indexes
refundSchema.index({ referenceCode: 1 });
refundSchema.index({ customerId: 1 });
refundSchema.index({ status: 1 });

module.exports = mongoose.model('Refund', refundSchema);
