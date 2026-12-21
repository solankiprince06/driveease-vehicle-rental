import { Router } from 'express';
import {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectId } from '../middleware/objectId.js';
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleQuerySchema
} from '../utils/validationSchemas.js';

const router = Router();

router.get('/', validate({ query: vehicleQuerySchema }), getVehicles);
router.get('/:id', validateObjectId('id'), getVehicleById);

// Admin-only routes
router.post(
  '/',
  protect,
  adminOnly,
  validate({ body: createVehicleSchema }),
  createVehicle
);

router.put(
  '/:id',
  protect,
  adminOnly,
  validateObjectId('id'),
  validate({ body: updateVehicleSchema }),
  updateVehicle
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  validateObjectId('id'),
  deleteVehicle
);

export default router;

