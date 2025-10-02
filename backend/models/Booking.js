const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingCode: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
    default: 'pending'
  },
  pickupLocation: String,
  dropoffLocation: String,
  notes: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'partially_refunded'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Generate unique booking code before saving
bookingSchema.pre('save', async function(next) {
  if (!this.bookingCode) {
    let bookingCode;
    let isUnique = false;
    
    while (!isUnique) {
      bookingCode = 'BK' + Date.now() + Math.random().toString(36).substr(2, 3).toUpperCase();
      const existingBooking = await this.constructor.findOne({ bookingCode });
      if (!existingBooking) {
        isUnique = true;
      }
    }
    
    this.bookingCode = bookingCode;
  }
  next();
});

// Indexes
bookingSchema.index({ bookingCode: 1 });
bookingSchema.index({ customerId: 1 });
bookingSchema.index({ vehicleId: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
