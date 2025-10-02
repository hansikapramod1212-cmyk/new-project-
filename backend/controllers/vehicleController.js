const Vehicle = require('../models/Vehicle');

// Get all vehicles with filters
exports.getAllVehicles = async (req, res) => {
  try {
    const { type, status, minRate, maxRate, search } = req.query;
    const filter = { isArchived: false };

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (minRate || maxRate) {
      filter.dailyRate = {};
      if (minRate) filter.dailyRate.$gte = Number(minRate);
      if (maxRate) filter.dailyRate.$lte = Number(maxRate);
    }
    if (search) {
      filter.$or = [
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { plateNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const vehicles = await Vehicle.find(filter)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });

    // Sanitize images/features before sending to client
    const sanitized = vehicles.map(v => sanitizeVehicle(v.toObject()));
    res.json({ success: true, data: sanitized });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single vehicle
exports.getVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!vehicle || vehicle.isArchived) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    const sanitized = sanitizeVehicle(vehicle.toObject());
    res.json({ success: true, data: sanitized });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper to sanitize vehicle fields that may be malformed
function sanitizeVehicle(raw) {
  const v = { ...raw };

  // Normalize features: may be stored as JSON string inside array or as string
  try {
    if (Array.isArray(v.features)) {
      // Some records have feature array with a single JSON string element, e.g. ['["a","b"]']
      if (v.features.length === 1 && typeof v.features[0] === 'string') {
        try {
          const parsed = JSON.parse(v.features[0]);
          if (Array.isArray(parsed)) v.features = parsed;
        } catch (e) {
          // fallback: split by comma
          v.features = v.features[0].split(',').map(f => f.trim()).filter(Boolean);
        }
      } else {
        v.features = v.features.map(f => (typeof f === 'string' ? f : '')).filter(Boolean);
      }
    } else if (typeof v.features === 'string') {
      try {
        const parsed = JSON.parse(v.features);
        if (Array.isArray(parsed)) v.features = parsed;
        else v.features = v.features.split(',').map(f => f.trim()).filter(Boolean);
      } catch (e) {
        v.features = v.features.split(',').map(f => f.trim()).filter(Boolean);
      }
    } else {
      v.features = [];
    }
  } catch (e) {
    v.features = [];
  }

  // Normalize images: ensure array of valid upload paths
  try {
    let images = v.images;
    if (typeof images === 'string') {
      try {
        images = JSON.parse(images);
      } catch (e) {
        // nothing
      }
    }

    if (Array.isArray(images)) {
      // Filter out entries that are single bracket characters or empty
      images = images.filter(item => {
        if (!item) return false;
        if (typeof item !== 'string') return false;
        const trimmed = item.trim();
        if (trimmed === '[' || trimmed === ']' ) return false;
        // Accept items that look like upload paths
        return trimmed.startsWith('/uploads/') || trimmed.match(/\.(jpg|jpeg|png|webp)$/i);
      });
    } else {
      images = [];
    }

    v.images = images;
  } catch (e) {
    v.images = [];
  }

  return v;
}

// Create vehicle (Admin only)
exports.createVehicle = async (req, res) => {
  try {
    const vehicleData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Parse features if it's a JSON string (from FormData)
    if (typeof vehicleData.features === 'string') {
      try {
        vehicleData.features = JSON.parse(vehicleData.features);
      } catch (e) {
        // If parsing fails, split by comma
        vehicleData.features = vehicleData.features.split(',').map(f => f.trim()).filter(f => f);
      }
    }

    // Handle image uploads if present
    if (req.files && req.files.length > 0) {
      vehicleData.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    const vehicle = await Vehicle.create(vehicleData);
    res.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Plate number already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update vehicle (Admin only)
exports.updateVehicle = async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      updatedBy: req.user.id
    };

    // Parse features if it's a JSON string (from FormData)
    if (typeof updateData.features === 'string') {
      try {
        updateData.features = JSON.parse(updateData.features);
      } catch (e) {
        // If parsing fails, split by comma
        updateData.features = updateData.features.split(',').map(f => f.trim()).filter(f => f);
      }
    }

    // Parse existingImages if it's a JSON string (from FormData)
    let existingImages = [];
    if (typeof updateData.existingImages === 'string') {
      try {
        existingImages = JSON.parse(updateData.existingImages);
      } catch (e) {
        existingImages = [];
      }
    } else if (Array.isArray(updateData.existingImages)) {
      existingImages = updateData.existingImages;
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      updateData.images = [...existingImages, ...newImages];
    } else {
      updateData.images = existingImages;
    }

    // Remove existingImages from updateData as it's not a schema field
    delete updateData.existingImages;

    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete vehicle (Admin only - soft delete)
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { isArchived: true, status: 'retired', updatedBy: req.user.id },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    res.json({ success: true, message: 'Vehicle archived successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update vehicle status
exports.updateVehicleStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { status, updatedBy: req.user.id },
      { new: true, runValidators: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add maintenance record
exports.addMaintenance = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    vehicle.maintenanceSchedule.push(req.body);
    vehicle.updatedBy = req.user.id;
    await vehicle.save();

    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
