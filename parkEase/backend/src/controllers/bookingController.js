import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import ParkingSlot from '../models/ParkingSlot.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Slot details to send along with a booking
const SLOT_FIELDS = 'slotNumber vehicleType floor hourlyRate status';

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { slotId, vehicleNumber, vehicleType } = req.body;
  const session = await mongoose.startSession();
  let booking;

  try {
    await session.withTransaction(async () => {
      const slot = await ParkingSlot.findById(slotId).session(session);
      if (!slot) throw new ApiError(404, 'Slot not found');
      if (slot.vehicleType !== vehicleType) {
        throw new ApiError(400, 'Vehicle type does not match this slot');
      }

      // Reserve only if it is still Available
      const reserved = await ParkingSlot.findOneAndUpdate(
        { _id: slotId, status: 'Available' },
        { status: 'Reserved' },
        { new: true, session }
      );
      if (!reserved) throw new ApiError(409, 'Slot is no longer available');

      [booking] = await Booking.create(
        [{ userId: req.user.id, slotId, vehicleNumber, vehicleType }],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  await booking.populate('slotId', SLOT_FIELDS);
  res.status(201).json({ success: true, data: booking });
});

// GET /api/bookings/me
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user.id })
    .populate('slotId', SLOT_FIELDS)
    .sort({ createdAt: -1 });

  res.json({ success: true, count: bookings.length, data: bookings });
});

// PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const found = await Booking.findById(req.params.id);
  if (!found) throw new ApiError(404, 'Booking not found');

  const isOwner = found.userId.toString() === req.user.id.toString();
  if (req.user.role !== 'admin' && !isOwner) {
    throw new ApiError(403, 'You cannot cancel this booking');
  }

  const session = await mongoose.startSession();
  let booking;

  try {
    await session.withTransaction(async () => {
      booking = await Booking.findOneAndUpdate(
        { _id: found._id, bookingStatus: 'Reserved' },
        { bookingStatus: 'Cancelled' },
        { new: true, session }
      );
      if (!booking) throw new ApiError(409, 'Only reserved bookings can be cancelled');

      await ParkingSlot.updateOne(
        { _id: booking.slotId, status: 'Reserved' },
        { status: 'Available' },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  await booking.populate('slotId', SLOT_FIELDS);
  res.json({ success: true, data: booking });
});