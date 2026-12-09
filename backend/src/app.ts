import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { AppContainer } from './container/index.js';
import { env } from './infrastructure/config/env.js';
import { errorHandler } from './presentation/middleware/errorHandler.js';
import { notFoundHandler } from './presentation/middleware/notFoundHandler.js';
import { originCheck } from './presentation/middleware/originCheck.js';
import { apiRateLimiter } from './presentation/middleware/rateLimiter.js';
import { createAuditLogRouter } from './presentation/routes/auditLog.routes.js';
import { createAuthRouter } from './presentation/routes/auth.routes.js';
import { createBranchRouter } from './presentation/routes/branch.routes.js';
import { createHealthRouter } from './presentation/routes/health.routes.js';
import { createStudentRouter } from './presentation/routes/student.routes.js';

export function createApp(container: AppContainer): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.ALLOWED_FRONTEND_ORIGIN,
      credentials: true,
    }),
  );
  app.use(apiRateLimiter);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(originCheck);

  app.use('/api/v1', createHealthRouter(container.healthController));
  app.use('/api/v1/auth', createAuthRouter(container.authController, container.authenticate));
  app.use('/api/v1/branches', createBranchRouter(container.branchController, container.authenticate));
  app.use('/api/v1/students', createStudentRouter(container.studentController, container.authenticate));
  app.use('/api/v1/audit-logs', createAuditLogRouter(container.auditLogController, container.authenticate));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
