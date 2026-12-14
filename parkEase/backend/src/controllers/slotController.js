import ParkingSlot from '../models/ParkingSlot.js';
import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Fields an admin may change through PATCH /api/slots/:id.
// `status` is intentionally excluded: slot status is owned by the
// booking / entry / exit workflows, not by direct slot edits.
const EDITABLE_FIELDS = ['slotNumber', 'floor', 'vehicleType', 'hourlyRate'];

// GET /api/slots — authenticated drivers and admins.
// Supports validated filters: vehicleType, status, floor.
export const getSlots = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.vehicleType) {
    filter.vehicleType = req.query.vehicleType;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.floor !== undefined && req.query.floor !== '') {
    filter.floor = Number(req.query.floor);
  }

  const slots = await ParkingSlot.find(filter).sort({ floor: 1, slotNumber: 1 });

  res.status(200).json({
    success: true,
    count: slots.length,
    data: slots,
  });
});

// GET /api/slots/:id — authenticated drivers and admins.
export const getSlotById = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);

  if (!slot) {
    throw new ApiError(404, 'Parking slot not found');
  }

  res.status(200).json({
    success: true,
    data: slot,
  });
});

// POST /api/slots — admin only (enforced in the router).
// New slots always start as 'Available', regardless of any submitted status.
export const createSlot = asyncHandler(async (req, res) => {
  const { slotNumber, floor, vehicleType, hourlyRate } = req.body;

  const existingSlot = await ParkingSlot.findOne({ slotNumber });
  if (existingSlot) {
    throw new ApiError(409, 'A parking slot with this slot number already exists');
  }

  const slot = await ParkingSlot.create({
    slotNumber,
    floor: Number(floor),
    vehicleType,
    hourlyRate: Number(hourlyRate),
    status: 'Available',
  });

  res.status(201).json({
    success: true,
    data: slot,
  });
});

// PATCH /api/slots/:id — admin only.
// Only allow-listed fields are applied. A submitted `status` is ignored.
export const updateSlot = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);

  if (!slot) {
    throw new ApiError(404, 'Parking slot not found');
  }

  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] =
        field === 'floor' || field === 'hourlyRate'
          ? Number(req.body[field])
          : req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No updatable slot fields were provided');
  }

  if (
    updates.slotNumber !== undefined &&
    updates.slotNumber !== slot.slotNumber
  ) {
    const duplicate = await ParkingSlot.findOne({
      slotNumber: updates.slotNumber,
      _id: { $ne: slot._id },
    });
    if (duplicate) {
      throw new ApiError(409, 'A parking slot with this slot number already exists');
    }
  }

  Object.assign(slot, updates);
  await slot.save();

  res.status(200).json({
    success: true,
    data: slot,
  });
});

// DELETE /api/slots/:id — admin only.
// Refuses to delete a slot that still has a Reserved or Active booking.
export const deleteSlot = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);

  if (!slot) {
    throw new ApiError(404, 'Parking slot not found');
  }

  const activeBooking = await Booking.findOne({
    slotId: slot._id,
    bookingStatus: { $in: ['Reserved', 'Active'] },
  });

  if (activeBooking) {
    throw new ApiError(
      409,
      'Cannot delete a slot that has a reserved or active booking'
    );
  }

  await slot.deleteOne();

  res.status(200).json({
    success: true,
    message: `Parking slot ${slot.slotNumber} deleted`,
    data: slot,
  });
});
