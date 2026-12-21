import { Router } from 'express';
import { getUsers, updateProfile } from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../utils/validationSchemas.js';

const router = Router();

// Admin-only: list all users
router.get('/', protect, adminOnly, getUsers);

// Logged-in user: update own profile
router.patch('/me', protect, validate({ body: updateProfileSchema }), updateProfile);

export default router;

