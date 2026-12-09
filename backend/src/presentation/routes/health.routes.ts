import { Router } from 'express';
import type { HealthController } from '../controllers/HealthController.js';

export function createHealthRouter(healthController: HealthController): Router {
  const router = Router();
  router.get('/health', healthController.check);
  return router;
}
