const mongoose = require('mongoose');

const maintenanceScheduleSchema = new mongoose.Schema({
  scheduledDate: {
    type: Date,
    required: true
  },
  completedDate: Date,
  type: {
    type: String,
    enum: ['routine', 'repair', 'inspection', 'other'],
    required: true
  },
  description: String,
  cost: Number,
  notes: String
}, { _id: true });

const vehicleSchema = new mongoose.Schema({
  plateNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  make: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['sedan', 'suv', 'truck', 'van', 'convertible', 'sports', 'electric', 'hybrid'],
    required: true
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear() + 1
  },
  color: {
    type: String,
    trim: true
  },
  transmission: {
    type: String,
    enum: ['automatic', 'manual'],
    default: 'automatic'
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'hybrid'],
    default: 'petrol'
  },
  dailyRate: {
    type: Number,
    required: true,
    min: 0
  },
  hourlyRate: {
    type: Number,
    min: 0
  },
  seatingCapacity: {
    type: Number,
    required: true,
    min: 1,
    max: 50
  },
  mileage: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'rented', 'maintenance', 'retired'],
    default: 'available'
  },
  features: [{
    type: String,
    trim: true
  }],
  images: [{
    type: String
  }],
  location: {
    type: String,
    trim: true
  },
  maintenanceSchedule: [maintenanceScheduleSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
vehicleSchema.index({ plateNumber: 1 });
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ type: 1 });
vehicleSchema.index({ dailyRate: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
