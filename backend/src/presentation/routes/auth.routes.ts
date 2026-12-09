import { Router, type RequestHandler } from 'express';
import type { AuthController } from '../controllers/AuthController.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validateRequest.js';
import { loginSchema, registerStudentSchema } from '../validators/auth.validator.js';

export function createAuthRouter(
  authController: AuthController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.post(
    '/register',
    loginRateLimiter,
    validateBody(registerStudentSchema),
    authController.register,
  );
  router.post('/login', loginRateLimiter, validateBody(loginSchema), authController.login);
  router.post('/refresh', authController.refresh);
  router.post('/logout', authController.logout);
  router.get('/me', authenticate, authController.me);

  return router;
}
