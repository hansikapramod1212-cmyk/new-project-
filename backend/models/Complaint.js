const mongoose = require('mongoose');

const historyEntrySchema = new mongoose.Schema({
  status: String,
  comment: String,
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  changedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const complaintSchema = new mongoose.Schema({
  complaintCode: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle'
  },
  category: {
    type: String,
    enum: ['vehicle_condition', 'service_quality', 'billing', 'staff_behavior', 'other'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  attachments: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['filed', 'acknowledged', 'investigating', 'resolved', 'closed'],
    default: 'filed'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  history: [historyEntrySchema],
  resolutionSummary: String
}, {
  timestamps: true
});

// Generate unique complaint code before validation so it exists during schema validation
complaintSchema.pre('validate', function(next) {
  if (!this.complaintCode) {
    this.complaintCode = 'CP' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

// Indexes
complaintSchema.index({ complaintCode: 1 });
complaintSchema.index({ customerId: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ priority: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
