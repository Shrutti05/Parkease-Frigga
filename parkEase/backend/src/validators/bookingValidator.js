import { body, param } from 'express-validator';

export const createBookingValidator = [
  body('slotId').isMongoId().withMessage('A valid slot ID is required'),
  body('vehicleNumber')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .customSanitizer((value) => String(value).toUpperCase()),
  body('vehicleType').isIn(['Car', 'Bike']).withMessage('Vehicle type must be Car or Bike'),
];

export const bookingIdValidator = [
  param('id').isMongoId().withMessage('A valid booking ID is required'),
];