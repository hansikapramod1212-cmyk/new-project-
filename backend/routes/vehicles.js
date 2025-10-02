const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const vehicleController = require('../controllers/vehicleController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'vehicle-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// Public routes
router.get('/', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicle);

// Admin only routes
router.post('/', authenticate, authorize('admin'), upload.array('images', 5), vehicleController.createVehicle);
router.put('/:id', authenticate, authorize('admin'), upload.array('images', 5), vehicleController.updateVehicle);
router.delete('/:id', authenticate, authorize('admin'), vehicleController.deleteVehicle);
router.patch('/:id/status', authenticate, authorize('admin'), vehicleController.updateVehicleStatus);
router.post('/:id/maintenance', authenticate, authorize('admin'), vehicleController.addMaintenance);

module.exports = router;
