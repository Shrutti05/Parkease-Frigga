import dns from 'node:dns';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import ParkingSlot from '../src/models/ParkingSlot.js';
dns.setServers(['8.8.8.8', '8.8.4.4']);
// Load environment variables (backend/.env)
dotenv.config();

// Connect to MongoDB
async function connect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
}

// Read the seed admin credentials from the environment.
// No hard-coded password: if any are missing, the script stops
// with a clear message instead of creating a guessable account.
function readAdminCredentials() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  const missing = [];
  if (!name) missing.push('ADMIN_NAME');
  if (!email) missing.push('ADMIN_EMAIL');
  if (!password) missing.push('ADMIN_PASSWORD');

  if (missing.length > 0) {
    console.error('❌ Missing admin seed credentials in backend/.env:');
    missing.forEach((key) => console.error(`   - ${key}`));
    console.error('Set them in backend/.env, then re-run: node scripts/seed.js');
    process.exit(1);
  }

  return { name, email, password };
}

// Create the initial admin account — only if no admin exists yet.
// The password is bcrypt-hashed so only the hash ever reaches the database.
async function createAdmin() {
  const { name, email, password } = readAdminCredentials();

  const adminExists = await User.findOne({ role: 'admin' });
  if (adminExists) {
    console.log('✅ Admin account already exists, skipping seed');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = new User({
    name,
    email,
    password: hashedPassword,
    role: 'admin',
  });

  await admin.save();
  console.log(`✅ Initial admin account created (${email})`);
}

// Seed parking slots — insert only slots that are missing.
// Existing slots (and their status/rates) are never overwritten or deleted.
async function seedSlots() {
  const floors = 3;
  const slotsPerFloor = 10;

  let created = 0;
  let skipped = 0;

  for (let floor = 1; floor <= floors; floor++) {
    for (let i = 1; i <= slotsPerFloor; i++) {
      const slotNumber = `${floor}-${i}`;
      const vehicleType = i % 2 === 0 ? 'Car' : 'Bike'; // Alternate for demo
      const hourlyRate = vehicleType === 'Car' ? 30 : 10;

      const existing = await ParkingSlot.findOne({ slotNumber });
      if (existing) {
        skipped++;
        continue;
      }

      await ParkingSlot.create({
        slotNumber,
        floor,
        vehicleType,
        hourlyRate,
        status: 'Available',
      });
      created++;
    }
  }

  console.log(`✅ Parking slots seeded (${created} created, ${skipped} already existed)`);
}

async function main() {
  await connect();
  await createAdmin();
  await seedSlots();
  console.log('🚀 Seed script completed successfully');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((error) => {
  console.error('❌ Seed failed:', error.message);
  process.exit(1);
});
