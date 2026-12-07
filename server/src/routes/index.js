import { Router } from 'express';
import mongoose from 'mongoose';
import locationRoutes from './locationRoutes.js';
import moderationRoutes from './moderationRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.json({
    success: true,
    data: {
      status: readyState === 1 ? 'ok' : 'degraded',
      database: states[readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/locations', locationRoutes);
router.use('/moderation', moderationRoutes);

export default router;
