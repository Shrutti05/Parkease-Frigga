import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingSlot',
    required: [true, 'Slot ID is required'],
  },
  vehicleNumber: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
  },
  vehicleType: {
    type: String,
    enum: ['Car', 'Bike'],
    required: [true, 'Vehicle type is required'],
  },
  bookingStatus: {
    type: String,
    enum: ['Reserved', 'Active', 'Completed', 'Cancelled'],
    default: 'Reserved',
  },
  entryTime: {
    type: Date,
  },
  exitTime: {
    type: Date,
  },
  totalFee: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;