import { Router } from 'express';

import {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading
} from '../controllers/reading.controller.js';

import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

import {
  createReadingSchema,
  updateReadingSchema,
  readingQuerySchema
} from '../validators/reading.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(readingQuerySchema, 'query'), getReadings);
router.post('/', validate(createReadingSchema), createReading);
router.get('/:id', getReadingById);
router.put('/:id', validate(updateReadingSchema), updateReading);
router.delete('/:id', deleteReading);

export default router;
