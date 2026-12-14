import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getMyBookings,
} from '../controllers/bookingController.js';
import { authorizeRoles, protect } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { bookingIdValidator, createBookingValidator } from '../validators/bookingValidator.js';

const router = Router();

// Only drivers can book a slot
router.post('/', protect, authorizeRoles('driver'), createBookingValidator, validate, createBooking);
router.get('/me', protect, getMyBookings);
router.patch('/:id/cancel', protect, bookingIdValidator, validate, cancelBooking);

export default router;