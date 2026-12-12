import mongoose from 'mongoose';

const parkingSlotSchema = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: [true, 'Slot number is required'],
    unique: true,
    trim: true,
  },
  floor: {
    type: Number,
    required: [true, 'Floor number is required'],
  },
  vehicleType: {
    type: String,
    enum: ['Car', 'Bike'],
    required: [true, 'Vehicle type is required'],
  },
  hourlyRate: {
    type: Number,
    required: [true, 'Hourly rate is required'],
  },
  status: {
    type: String,
    enum: ['Available', 'Reserved', 'Occupied'],
    default: 'Available',
  },
}, { timestamps: true });

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);

export default ParkingSlot;