const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const complaintController = require('../controllers/complaintController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// Configure multer for attachments
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'complaint-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// All complaint routes require authentication
router.use(authenticate);

router.get('/', complaintController.getAllComplaints);
router.get('/:id', complaintController.getComplaint);
router.post('/', upload.array('attachments', 5), complaintController.createComplaint);
router.patch('/:id/status', authorize('admin'), complaintController.updateComplaintStatus);
router.post('/:id/comment', complaintController.addComment);
router.post('/:id/refund', authorize('admin'), complaintController.processRefund);

module.exports = router;
