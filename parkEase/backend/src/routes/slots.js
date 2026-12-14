import { Router } from 'express';
import {
  createSlot,
  deleteSlot,
  getSlotById,
  getSlots,
  updateSlot,
} from '../controllers/slotController.js';
import { authorizeRoles, protect } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import {
  createSlotValidator,
  slotIdValidator,
  slotQueryValidator,
  updateSlotValidator,
} from '../validators/slotValidator.js';

const router = Router();

// All slot routes require authentication. Read routes are available to both
// drivers and admins; mutations additionally require the admin role.
router.get('/', protect, slotQueryValidator, validate, getSlots);
router.get('/:id', protect, slotIdValidator, validate, getSlotById);
router.post('/', protect, authorizeRoles('admin'), createSlotValidator, validate, createSlot);
router.patch('/:id', protect, authorizeRoles('admin'), updateSlotValidator, validate, updateSlot);
router.delete('/:id', protect, authorizeRoles('admin'), slotIdValidator, validate, deleteSlot);

export default router;
