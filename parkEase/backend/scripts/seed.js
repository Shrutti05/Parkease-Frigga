import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import ParkingSlot from '../models/ParkingSlot.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
async function connect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

// Create initial admin account (only if no admin exists)
async function createAdmin() {
  const adminExists = await User.findOne({ role: 'admin' });
  if (adminExists) {
    console.log('✅ Admin account already exists, skipping seed');
    return;
  }

  const admin = new User({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123', // In real app, use hashed password
    role: 'admin',
  });

  await admin.save();
  console.log('✅ Initial admin account created');
}

// Seed parking slots
async function seedSlots() {
  // Clear existing slots
  await ParkingSlot.deleteMany({});

  // Define floors and slot numbers (example: 3 floors, 10 slots each)
  const floors = 3;
  const slotsPerFloor = 10;

  for (let floor = 1; floor <= floors; floor++) {
    for (let i = 1; i <= slotsPerFloor; i++) {
      const slotNumber = `${floor}-${i}`;
      const vehicleType = i % 2 === 0 ? 'Car' : 'Bike'; // Alternate for demo
      const hourlyRate = vehicleType === 'Car' ? 30 : 10;

      const slot = new ParkingSlot({
        slotNumber,
        floor,
        vehicleType,
        hourlyRate,
        status: 'Available',
      });

      await slot.save();
    }
  }

  console.log('✅ Parking slots seeded');
}

async function main() {
  await connect();
  await createAdmin();
  await seedSlots();
  console.log('🚀 Seed script completed successfully');
  process.exit(0);
}

main().catch(console.error);