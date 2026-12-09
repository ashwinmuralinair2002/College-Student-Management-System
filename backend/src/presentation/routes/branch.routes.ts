import { Router, type RequestHandler } from 'express';
import { Role } from '../../domain/enums/UserEnums.js';
import type { BranchController } from '../controllers/BranchController.js';
import { authorize } from '../middleware/authorize.js';
import { validateBody, validateParams } from '../middleware/validateRequest.js';
import {
  branchIdParamSchema,
  createBranchSchema,
  updateBranchSchema,
  updateBranchStatusSchema,
} from '../validators/branch.validator.js';

export function createBranchRouter(
  branchController: BranchController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.get('/active', branchController.getActive);

  router.use(authenticate, authorize(Role.ADMIN));

  router.get('/', branchController.getAll);
  router.post('/', validateBody(createBranchSchema), branchController.create);
  router.patch(
    '/:id',
    validateParams(branchIdParamSchema),
    validateBody(updateBranchSchema),
    branchController.update,
  );
  router.patch(
    '/:id/status',
    validateParams(branchIdParamSchema),
    validateBody(updateBranchStatusSchema),
    branchController.updateStatus,
  );
  router.delete('/:id', validateParams(branchIdParamSchema), branchController.delete);

  return router;
}
