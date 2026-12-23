import { Router } from 'express';

import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
  getDashboardSummary,
  getWeeklyTrend,
  getAnalyticsReport
} from '../controllers/report.controller.js';

import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  reportDateQuerySchema,
  reportMonthQuerySchema
} from '../validators/report.validator.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard-summary', getDashboardSummary);
router.get('/weekly-trend', getWeeklyTrend);
router.get('/analytics', getAnalyticsReport);
router.get('/daily', validate(reportDateQuerySchema, 'query'), getDailyReport);
router.get('/month-to-date', validate(reportDateQuerySchema, 'query'), getMonthToDateReport);
router.get('/monthly', validate(reportMonthQuerySchema, 'query'), getMonthlyReport);

export default router;
