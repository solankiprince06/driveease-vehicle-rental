import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  updateBookingStatus
} from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectId } from '../middleware/objectId.js';
import {
  createBookingSchema,
  updateBookingStatusSchema,
  bookingQuerySchema
} from '../utils/validationSchemas.js';

const router = Router();

// Logged-in user routes
router.post(
  '/',
  protect,
  validate({ body: createBookingSchema }),
  createBooking
);

router.get('/my', protect, getMyBookings);

router.patch(
  '/:id/cancel',
  protect,
  validateObjectId('id'),
  cancelBooking
);

// Admin-only routes
router.get(
  '/',
  protect,
  adminOnly,
  validate({ query: bookingQuerySchema }),
  getAllBookings
);

router.patch(
  '/:id/status',
  protect,
  adminOnly,
  validateObjectId('id'),
  validate({ body: updateBookingStatusSchema }),
  updateBookingStatus
);

export default router;

