import { body, param, query } from 'express-validator';

// Route-param validation shared by GET/PATCH/DELETE /api/slots/:id.
// Reject malformed ObjectIds with the standard 400 validation response
// instead of letting Mongoose throw a CastError deeper in the stack.
export const slotIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid parking slot id'),
];

// Query validation for GET /api/slots.
// All filters are optional, but wrong values are rejected clearly instead
// of being passed silently into a MongoDB filter.
export const slotQueryValidator = [
  query('vehicleType')
    .optional()
    .isIn(['Car', 'Bike'])
    .withMessage('vehicleType must be Car or Bike'),
  query('status')
    .optional()
    .isIn(['Available', 'Reserved', 'Occupied'])
    .withMessage('status must be Available, Reserved, or Occupied'),
  query('floor')
    .optional()
    .isInt({ min: 1 })
    .withMessage('floor must be a positive integer'),
];

// POST /api/slots payload rules (admin only, enforced in the router).
// `status` is deliberately not accepted here: new slots are always created
// with status 'Available' by the controller.
export const createSlotValidator = [
  body('slotNumber')
    .trim()
    .notEmpty()
    .withMessage('Slot number is required')
    .isLength({ max: 30 })
    .withMessage('Slot number must be at most 30 characters'),
  body('floor')
    .notEmpty()
    .withMessage('Floor is required')
    .isInt({ min: 1 })
    .withMessage('Floor must be a positive integer'),
  body('vehicleType')
    .notEmpty()
    .withMessage('Vehicle type is required')
    .isIn(['Car', 'Bike'])
    .withMessage('Vehicle type must be Car or Bike'),
  body('hourlyRate')
    .notEmpty()
    .withMessage('Hourly rate is required')
    .isFloat({ gt: 0 })
    .withMessage('Hourly rate must be a positive number'),
];

// PATCH /api/slots/:id payload rules (admin only).
// Each editable field is optional, but must be valid when supplied.
// `status` is intentionally absent: direct status changes are not allowed
// through this endpoint; status is owned by booking/entry/exit workflows.
export const updateSlotValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid parking slot id'),
  body('slotNumber')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Slot number cannot be empty')
    .isLength({ max: 30 })
    .withMessage('Slot number must be at most 30 characters'),
  body('floor')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Floor must be a positive integer'),
  body('vehicleType')
    .optional()
    .isIn(['Car', 'Bike'])
    .withMessage('Vehicle type must be Car or Bike'),
  body('hourlyRate')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Hourly rate must be a positive number'),
];
