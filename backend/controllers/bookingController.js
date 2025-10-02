const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const mongoose = require('mongoose');

// Get all bookings (Admin sees all, users see their own)
exports.getAllBookings = async (req, res) => {
  try {
    const filter = {};
    
    // If not admin, only show user's own bookings
    if (req.user.role !== 'admin') {
      filter.customerId = req.user.id;
    }

    const bookings = await Booking.find(filter)
      .populate('customerId', 'name email')
      .populate('vehicleId')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single booking
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('vehicleId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if user has permission to view this booking
    if (req.user.role !== 'admin' && booking.customerId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create booking (Authenticated users only)
exports.createBooking = async (req, res) => {
  try {
    console.log('Creating booking with data:', req.body);
    console.log('User:', req.user.id);
    
    const { vehicleId, startDate, endDate, pickupLocation, dropoffLocation, notes } = req.body;

    // Validate required fields
    if (!vehicleId || !startDate || !endDate || !pickupLocation) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: vehicleId, startDate, endDate, pickupLocation' 
      });
    }

    // Validate ObjectId format for vehicleId
    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ success: false, message: 'Invalid vehicle ID format' });
    }

    // Check if vehicle exists and is available
    console.log('Looking for vehicle with ID:', vehicleId);
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    
    console.log('Vehicle found:', vehicle.plateNumber, 'status:', vehicle.status);
    if (vehicle.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Vehicle is not available' });
    }

    // Validate dates
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);
    
    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    }
    
    if (startDateObj >= endDateObj) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    // Check for overlapping bookings
    const overlapping = await Booking.findOne({
      vehicleId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        { startDate: { $lte: endDateObj }, endDate: { $gte: startDateObj } }
      ]
    });

    if (overlapping) {
      return res.status(400).json({ success: false, message: 'Vehicle is already booked for these dates' });
    }

    // Calculate total amount
    const days = Math.ceil((endDateObj - startDateObj) / (1000 * 60 * 60 * 24));
    const totalAmount = days * vehicle.dailyRate;

    console.log('Creating booking with totalAmount:', totalAmount, 'for', days, 'days');

    // Generate unique booking code
    const generateBookingCode = () => {
      return 'BK' + Date.now() + Math.random().toString(36).substr(2, 3).toUpperCase();
    };

    let bookingCode = generateBookingCode();
    
    // Ensure uniqueness
    let existingBooking = await Booking.findOne({ bookingCode });
    while (existingBooking) {
      bookingCode = generateBookingCode();
      existingBooking = await Booking.findOne({ bookingCode });
    }

    const booking = await Booking.create({
      bookingCode,
      customerId: req.user.id,
      vehicleId,
      startDate: startDateObj,
      endDate: endDateObj,
      totalAmount,
      pickupLocation,
      dropoffLocation,
      notes
    });

    // Update vehicle status to reserved
    vehicle.status = 'reserved';
    await vehicle.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customerId', 'name email')
      .populate('vehicleId');

    res.status(201).json({ success: true, data: populatedBooking });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && booking.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    booking.status = status;
    await booking.save();

    // Update vehicle status if booking is completed or cancelled
    if (status === 'completed' || status === 'cancelled') {
      const vehicle = await Vehicle.findById(booking.vehicleId);
      if (vehicle && (vehicle.status === 'reserved' || vehicle.status === 'rented')) {
        vehicle.status = 'available';
        await vehicle.save();
      }
    } else if (status === 'active') {
      // When booking becomes active, mark vehicle as rented
      const vehicle = await Vehicle.findById(booking.vehicleId);
      if (vehicle) {
        vehicle.status = 'rented';
        await vehicle.save();
      }
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customerId', 'name email')
      .populate('vehicleId');

    res.json({ success: true, data: populatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && booking.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Only allow cancellation of pending or confirmed bookings
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Make vehicle available again
    const vehicle = await Vehicle.findById(booking.vehicleId);
    if (vehicle && (vehicle.status === 'reserved' || vehicle.status === 'rented')) {
      vehicle.status = 'available';
      await vehicle.save();
    }

    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};