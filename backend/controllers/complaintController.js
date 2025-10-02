const Complaint = require('../models/Complaint');
const Booking = require('../models/Booking');
const Refund = require('../models/Refund');

// Get all complaints (Admin sees all, users see their own)
exports.getAllComplaints = async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    const filter = {};

    // If not admin, only show user's own complaints
    if (req.user.role !== 'admin') {
      filter.customerId = req.user.id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('vehicleId')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    // Populate refund information for each complaint
    const complaintsWithRefunds = await Promise.all(
      complaints.map(async (complaint) => {
        const refund = await Refund.findOne({ complaintId: complaint._id })
          .select('referenceCode amount status processedAt');
        
        const complaintObj = complaint.toObject();
        if (refund) {
          complaintObj.refund = refund;
        }
        return complaintObj;
      })
    );

    res.json({ success: true, data: complaintsWithRefunds });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single complaint
exports.getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('vehicleId')
      .populate('assignedTo', 'name email')
      .populate('history.changedBy', 'name email');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && complaint.customerId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Fetch refund information if exists
    const refund = await Refund.findOne({ complaintId: complaint._id })
      .select('referenceCode amount status processedAt processedBy processingNotes paymentChannel');

    const complaintObj = complaint.toObject();
    if (refund) {
      complaintObj.refund = refund;
    }

    res.json({ success: true, data: complaintObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create complaint (Authenticated users only)
exports.createComplaint = async (req, res) => {
  try {
    const { bookingId, vehicleId, category, description } = req.body;

    // Debug: log incoming payload and file count to help diagnose 500 errors
    try {
      console.log('createComplaint called - payload:', {
        userId: req.user && (req.user.id || req.user._id),
        bookingId,
        vehicleId,
        category,
        description,
        filesCount: req.files ? req.files.length : 0,
      });
    } catch (logErr) {
      console.error('Error logging createComplaint payload:', logErr);
    }

    // Basic validation: required fields
    const allowedCategories = ['vehicle_condition', 'service_quality', 'billing', 'staff_behavior', 'other'];
    if (!category || !description) {
      return res.status(400).json({ success: false, message: 'Category and description are required' });
    }
    if (!allowedCategories.includes(category)) {
      return res.status(400).json({ success: false, message: `Invalid category. Allowed: ${allowedCategories.join(', ')}` });
    }

    // Verify booking exists and belongs to user (if bookingId provided)
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }
      if (booking.customerId.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const complaintData = {
      customerId: req.user.id,
      bookingId,
      vehicleId,
      category,
      description
    };

    // Handle file attachments if present
    if (req.files && req.files.length > 0) {
      complaintData.attachments = req.files.map(file => `/uploads/${file.filename}`);
    }

    const complaint = await Complaint.create(complaintData);

    // Add initial history entry
    complaint.history.push({
      status: 'filed',
      comment: 'Complaint filed by customer',
      changedBy: req.user.id,
      changedAt: new Date()
    });
    await complaint.save();

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('vehicleId');

    res.status(201).json({ success: true, data: populatedComplaint });
  } catch (error) {
    // Log full error for easier debugging
    console.error('Complaint creation error:', error);
    if (error && error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Validation error', details: Object.values(error.errors).map(e => e.message) });
    }
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

// Update complaint status (Admin only)
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { status, comment, priority, assignedTo, resolutionSummary } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (resolutionSummary) updateData.resolutionSummary = resolutionSummary;

    // Add to history
    complaint.history.push({
      status: status || complaint.status,
      comment: comment || `Status updated to ${status}`,
      changedBy: req.user.id,
      changedAt: new Date()
    });

    Object.assign(complaint, updateData);
    await complaint.save();

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('vehicleId')
      .populate('assignedTo', 'name email')
      .populate('history.changedBy', 'name email');

    res.json({ success: true, data: populatedComplaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add comment to complaint
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && complaint.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    complaint.history.push({
      status: complaint.status,
      comment,
      changedBy: req.user.id,
      changedAt: new Date()
    });
    await complaint.save();

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('history.changedBy', 'name email');

    res.json({ success: true, data: populatedComplaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Process refund for complaint (Admin only)
exports.processRefund = async (req, res) => {
  try {
    // Coerce refundLevel to a number in case it's sent as a string from the client
    let { refundLevel, reason } = req.body; // refundLevel: 25, 50, or 100 (percentage)
    refundLevel = Number(refundLevel);

    // Debug: log incoming payload to help diagnose 400 errors
    console.log('processRefund called - body:', { refundLevel, reason, paramsId: req.params.id, user: req.user && (req.user.id || req.user._id) });
    const complaint = await Complaint.findById(req.params.id)
      .populate('bookingId')
      .populate('customerId');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (!complaint.bookingId) {
      return res.status(400).json({ success: false, message: 'Complaint must be linked to a booking to process refund' });
    }

    // Validate refund level
    if (![25, 50, 100].includes(refundLevel)) {
      return res.status(400).json({ success: false, message: 'Refund level must be 25%, 50%, or 100%' });
    }

    const booking = complaint.bookingId;
    
    // Check if booking allows refund processing (pending, paid, or already partially refunded)
    const allowedPaymentStatuses = ['pending', 'paid', 'partially_refunded'];
    if (!allowedPaymentStatuses.includes(booking.paymentStatus)) {
      return res.status(400).json({ success: false, message: `Booking payment status must be one of: ${allowedPaymentStatuses.join(', ')}. Current status: ${booking.paymentStatus}` });
    }

    // Calculate refund amount based on percentage
    const refundAmount = Math.round((booking.totalAmount * refundLevel) / 100);

    // Check if refund already exists for this complaint
    const existingRefund = await Refund.findOne({ complaintId: complaint._id });
    if (existingRefund) {
      return res.status(400).json({ success: false, message: 'Refund already processed for this complaint' });
    }

    // Create refund
    const refund = await Refund.create({
      complaintId: complaint._id,
      bookingId: booking._id,
      customerId: complaint.customerId._id,
      amount: refundAmount,
      currency: 'LKR',
      reason: reason || `${refundLevel}% refund for complaint #${complaint.complaintCode}`,
      status: 'approved', // Auto-approve refunds created by admin
      processedBy: req.user.id,
      processedAt: new Date()
    });

    // Update complaint status to resolved if not already
    if (complaint.status !== 'resolved' && complaint.status !== 'closed') {
      complaint.status = 'resolved';
      complaint.resolutionSummary = `${refundLevel}% refund processed (${refund.referenceCode})`;
      
      // Add history entry
      complaint.history.push({
        status: 'resolved',
        comment: `${refundLevel}% refund processed - Reference: ${refund.referenceCode}`,
        changedBy: req.user.id,
        changedAt: new Date()
      });
      
      await complaint.save();
    }

    const populatedRefund = await Refund.findById(refund._id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('complaintId')
      .populate('processedBy', 'name email');

    res.status(201).json({ 
      success: true, 
      data: populatedRefund,
      message: `${refundLevel}% refund processed successfully`
    });
  } catch (error) {
    console.error('Refund processing error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to process refund' });
  }
};
