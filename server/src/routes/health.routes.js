import { Router } from 'express';
import { performance } from 'node:perf_hooks';
import { checkDatabaseConnection } from '../config/database.js';

const router = Router();

router.get('/', async (req, res) => {
  const startedAt = performance.now();

  try {
    const database = await checkDatabaseConnection();

    return res.status(200).json({
      success: true,
      status: 'healthy',
      message: 'Gluco Meter API is running.',
      services: {
        api: 'healthy',
        database: 'connected'
      },
      responseTimeMs: Number(
        (performance.now() - startedAt).toFixed(2)
      ),
      timestamp: database.current_time
    });
  } catch (error) {
    console.error('Health check failed:', error.message);

    return res.status(503).json({
      success: false,
      status: 'unhealthy',
      message: 'A required service is unavailable.',
      services: {
        api: 'healthy',
        database: 'disconnected'
      },
      responseTimeMs: Number(
        (performance.now() - startedAt).toFixed(2)
      ),
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
