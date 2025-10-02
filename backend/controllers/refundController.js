const Refund = require('../models/Refund');
const Booking = require('../models/Booking');
const Complaint = require('../models/Complaint');

// Get all refunds (Admin sees all, users see their own)
exports.getAllRefunds = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    // If not admin, only show user's own refunds
    if (req.user.role !== 'admin') {
      filter.customerId = req.user.id;
    }

    if (status) filter.status = status;

    const refunds = await Refund.find(filter)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('complaintId')
      .populate('processedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: refunds });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single refund
exports.getRefund = async (req, res) => {
  try {
    const refund = await Refund.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('complaintId')
      .populate('processedBy', 'name email');

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && refund.customerId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create refund request
exports.createRefund = async (req, res) => {
  try {
    const { bookingId, complaintId, amount, reason } = req.body;

    // Verify booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if user owns the booking (if not admin)
    if (req.user.role !== 'admin' && booking.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Verify booking is paid
    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: 'Booking must be paid to request refund' });
    }

    // Verify complaint if provided
    if (complaintId) {
      const complaint = await Complaint.findById(complaintId);
      if (!complaint) {
        return res.status(404).json({ success: false, message: 'Complaint not found' });
      }
    }

    // Verify amount doesn't exceed booking amount
    if (amount > booking.totalAmount) {
      return res.status(400).json({ success: false, message: 'Refund amount cannot exceed booking amount' });
    }

    const refund = await Refund.create({
      bookingId,
      complaintId,
      customerId: booking.customerId,
      amount,
      reason
    });

    const populatedRefund = await Refund.findById(refund._id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('complaintId');

    res.status(201).json({ success: true, data: populatedRefund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update refund status (Admin only)
exports.updateRefundStatus = async (req, res) => {
  try {
    const { status, notes, paymentChannel } = req.body;
    const refund = await Refund.findById(req.params.id);

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    refund.status = status;
    refund.processedBy = req.user.id;
    refund.processedAt = new Date();
    
    if (notes) refund.notes = notes;
    if (paymentChannel) refund.paymentChannel = paymentChannel;

    await refund.save();

    // Update booking payment status if refund is paid
    if (status === 'paid') {
      const booking = await Booking.findById(refund.bookingId);
      if (booking) {
        const totalRefunded = await Refund.aggregate([
          { $match: { bookingId: booking._id, status: 'paid' } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const refundedAmount = totalRefunded.length > 0 ? totalRefunded[0].total : 0;
        
        if (refundedAmount >= booking.totalAmount) {
          booking.paymentStatus = 'refunded';
        } else if (refundedAmount > 0) {
          booking.paymentStatus = 'partially_refunded';
        }
        await booking.save();
      }
    }

    const populatedRefund = await Refund.findById(refund._id)
      .populate('customerId', 'name email')
      .populate('bookingId')
      .populate('complaintId')
      .populate('processedBy', 'name email');

    res.json({ success: true, data: populatedRefund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
