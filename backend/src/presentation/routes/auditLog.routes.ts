import { Router, type RequestHandler } from 'express';
import { Role } from '../../domain/enums/UserEnums.js';
import type { AuditLogController } from '../controllers/AuditLogController.js';
import { authorize } from '../middleware/authorize.js';
import { validateParams, validateQuery } from '../middleware/validateRequest.js';
import { auditLogIdParamSchema, auditLogQuerySchema } from '../validators/auditLog.validator.js';

export function createAuditLogRouter(
  auditLogController: AuditLogController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate, authorize(Role.ADMIN));

  router.get('/', validateQuery(auditLogQuerySchema), auditLogController.getAll);
  router.get('/:id', validateParams(auditLogIdParamSchema), auditLogController.getById);

  return router;
}
