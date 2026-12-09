import { Router, type RequestHandler } from 'express';
import { Role } from '../../domain/enums/UserEnums.js';
import type { StudentController } from '../controllers/StudentController.js';
import { authorize } from '../middleware/authorize.js';
import { validateParams } from '../middleware/validateRequest.js';
import { studentIdParamSchema } from '../validators/student.validator.js';

export function createStudentRouter(
  studentController: StudentController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate, authorize(Role.ADMIN));

  router.get('/pending', studentController.getPending);
  router.patch('/:id/approve', validateParams(studentIdParamSchema), studentController.approve);
  router.patch('/:id/reject', validateParams(studentIdParamSchema), studentController.reject);

  return router;
}
