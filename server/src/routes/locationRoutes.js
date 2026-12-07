import { Router } from 'express';
import {
  createLocation,
  getLocationById,
  listLocations,
  updateLocation,
} from '../controllers/locationController.js';
import { submitCorrection, submitFlag } from '../controllers/feedbackController.js';
import { validate } from '../middleware/validate.js';
import {
  createLocationBodySchema,
  listLocationsQuerySchema,
  objectIdParamSchema,
  updateLocationBodySchema,
} from '../validators/locationValidator.js';
import {
  createCorrectionBodySchema,
  createFlagBodySchema,
} from '../validators/feedbackValidator.js';

const router = Router();

router.get('/', validate({ query: listLocationsQuerySchema }), listLocations);
router.get('/:id', validate({ params: objectIdParamSchema }), getLocationById);
router.post('/', validate({ body: createLocationBodySchema }), createLocation);
router.patch(
  '/:id',
  validate({ params: objectIdParamSchema, body: updateLocationBodySchema }),
  updateLocation
);

router.post(
  '/:id/corrections',
  validate({ params: objectIdParamSchema, body: createCorrectionBodySchema }),
  submitCorrection
);
router.post(
  '/:id/flags',
  validate({ params: objectIdParamSchema, body: createFlagBodySchema }),
  submitFlag
);

export default router;
