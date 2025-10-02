const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Vehicle = require('./models/Vehicle');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vehicle-rental');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Vehicle.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user (provide plaintext password so schema pre-save hashes it once)
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@vehiclerental.com',
      password: 'admin123',
      role: 'admin',
      isEmailVerified: true
    });
    console.log('Created admin user');

    // Create customer user (plaintext password, hashed by model pre-save)
    const customer = await User.create({
      name: 'John Doe',
      email: 'customer@example.com',
      password: 'customer123',
      role: 'customer',
      isEmailVerified: true
    });
    console.log('Created customer user');

  // Create sample vehicles (rates are in LKR). The sample numeric values were originally small USD-like
  // numbers in the template; we store seed values in LKR. For sample data here we used an example
  // conversion of 1 USD ~= 365 LKR to produce realistic-looking LKR amounts.
  // If you prefer to use different amounts or keep original values, adjust these accordingly.
  // NOTE: This is a seeding convenience only — production data should use real rates in LKR.
  // Create sample vehicles
    const vehicles = [
      {
        plateNumber: 'ABC123',
        make: 'Toyota',
        model: 'Camry',
        type: 'sedan',
        year: 2023,
        color: 'Silver',
        transmission: 'automatic',
        fuelType: 'hybrid',
  dailyRate: 50 * 365, // ~ LKR
  hourlyRate: 8 * 365,
        seatingCapacity: 5,
        mileage: 15000,
        status: 'available',
        features: ['Bluetooth', 'Backup Camera', 'Lane Assist', 'Cruise Control'],
        location: 'Main Office',
        createdBy: admin._id
      },
      {
        plateNumber: 'XYZ789',
        make: 'Honda',
        model: 'CR-V',
        type: 'suv',
        year: 2024,
        color: 'Black',
        transmission: 'automatic',
        fuelType: 'petrol',
  dailyRate: 65 * 365,
  hourlyRate: 10 * 365,
        seatingCapacity: 7,
        mileage: 8000,
        status: 'available',
        features: ['4WD', 'Sunroof', 'Navigation', 'Heated Seats'],
        location: 'Main Office',
        createdBy: admin._id
      },
      {
        plateNumber: 'DEF456',
        make: 'Tesla',
        model: 'Model 3',
        type: 'electric',
        year: 2024,
        color: 'White',
        transmission: 'automatic',
        fuelType: 'electric',
  dailyRate: 85 * 365,
  hourlyRate: 12 * 365,
        seatingCapacity: 5,
        mileage: 5000,
        status: 'available',
        features: ['Autopilot', 'Premium Sound', 'Glass Roof', 'Supercharging'],
        location: 'Downtown Branch',
        createdBy: admin._id
      },
      {
        plateNumber: 'GHI321',
        make: 'Ford',
        model: 'F-150',
        type: 'truck',
        year: 2023,
        color: 'Blue',
        transmission: 'automatic',
        fuelType: 'diesel',
  dailyRate: 75 * 365,
  hourlyRate: 11 * 365,
        seatingCapacity: 5,
        mileage: 20000,
        status: 'available',
        features: ['Towing Package', '4x4', 'Bed Liner', 'Crew Cab'],
        location: 'Main Office',
        createdBy: admin._id
      },
      {
        plateNumber: 'JKL654',
        make: 'BMW',
        model: '3 Series',
        type: 'sedan',
        year: 2024,
        color: 'Gray',
        transmission: 'automatic',
        fuelType: 'petrol',
  dailyRate: 95 * 365,
  hourlyRate: 14 * 365,
        seatingCapacity: 5,
        mileage: 3000,
        status: 'available',
        features: ['Sport Package', 'Premium Audio', 'Leather Seats', 'Adaptive Cruise'],
        location: 'Downtown Branch',
        createdBy: admin._id
      }
    ];

    await Vehicle.insertMany(vehicles);
    console.log('Created sample vehicles');

    console.log('\n=== Seed Data Created Successfully ===');
    console.log('\nAdmin Credentials:');
    console.log('Email: admin@vehiclerental.com');
    console.log('Password: admin123');
    console.log('\nCustomer Credentials:');
    console.log('Email: customer@example.com');
    console.log('Password: customer123');
    console.log('\n======================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
