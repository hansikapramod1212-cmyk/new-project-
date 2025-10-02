const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refundController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// All refund routes require authentication
router.use(authenticate);

router.get('/', refundController.getAllRefunds);
router.get('/:id', refundController.getRefund);
router.post('/', refundController.createRefund);
router.patch('/:id/status', authorize('admin'), refundController.updateRefundStatus);

module.exports = router;
