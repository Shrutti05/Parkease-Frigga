import { Router } from 'express';
import { loginUser, registerUser } from '../controllers/authController.js';
import validate from '../middlewares/validate.js';
import { loginValidator, registerValidator } from '../validators/authValidator.js';

const router = Router();

// Public routes. Validation runs before controllers; validate then turns
// express-validator failures into the centralized { success, message } shape.
router.post('/register', registerValidator, validate, registerUser);
router.post('/login', loginValidator, validate, loginUser);

export default router;
