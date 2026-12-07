import { Router } from 'express';
import {
  getModerationQueue,
  resolveFlag,
  reviewCorrection,
} from '../controllers/moderationController.js';
import { validate } from '../middleware/validate.js';
import { objectIdParamSchema } from '../validators/locationValidator.js';
import {
  resolveFlagBodySchema,
  reviewCorrectionBodySchema,
} from '../validators/feedbackValidator.js';

const router = Router();

router.get('/queue', getModerationQueue);
router.patch(
  '/flags/:id',
  validate({ params: objectIdParamSchema, body: resolveFlagBodySchema }),
  resolveFlag
);
router.patch(
  '/corrections/:id',
  validate({ params: objectIdParamSchema, body: reviewCorrectionBodySchema }),
  reviewCorrection
);

export default router;
