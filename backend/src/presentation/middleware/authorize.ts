import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../../domain/enums/UserEnums.js';
import { ForbiddenError, UnauthorizedError } from '../../domain/errors/AppError.js';

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('Insufficient permissions'));
      return;
    }

    next();
  };
}
