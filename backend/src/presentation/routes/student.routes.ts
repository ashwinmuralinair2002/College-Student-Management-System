import { Router, type RequestHandler } from 'express';
import { Role } from '../../domain/enums/UserEnums.js';
import type { StudentController } from '../controllers/StudentController.js';
import { authorize } from '../middleware/authorize.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validateRequest.js';
import {
  deleteStudentSchema,
  studentDirectoryQuerySchema,
  studentIdParamSchema,
  suspendStudentSchema,
  updateStudentProfileSchema,
} from '../validators/student.validator.js';

export function createStudentRouter(
  studentController: StudentController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);

  // Student self-profile endpoints (must be registered before /:id)
  router.get('/me', authorize(Role.STUDENT), studentController.getMe);
  router.patch(
    '/me',
    authorize(Role.STUDENT),
    validateBody(updateStudentProfileSchema),
    studentController.updateMe,
  );

  // Admin student management endpoints
  router.get('/pending', authorize(Role.ADMIN), studentController.getPending);
  router.get(
    '/',
    authorize(Role.ADMIN),
    validateQuery(studentDirectoryQuerySchema),
    studentController.getDirectory,
  );
  router.get(
    '/:id',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    studentController.getById,
  );
  router.patch(
    '/:id',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    validateBody(updateStudentProfileSchema),
    studentController.updateByAdmin,
  );
  router.patch(
    '/:id/approve',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    studentController.approve,
  );
  router.patch(
    '/:id/reject',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    studentController.reject,
  );
  router.patch(
    '/:id/suspend',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    validateBody(suspendStudentSchema),
    studentController.suspend,
  );
  router.patch(
    '/:id/reactivate',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    studentController.reactivate,
  );
  router.delete(
    '/:id',
    authorize(Role.ADMIN),
    validateParams(studentIdParamSchema),
    validateBody(deleteStudentSchema),
    studentController.delete,
  );

  return router;
}
