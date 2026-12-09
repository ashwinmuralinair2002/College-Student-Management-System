import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError } from '../../domain/errors/AppError.js';
import { env } from '../../infrastructure/config/env.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function originCheck(req: Request, _res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get('origin');
  const referer = req.get('referer');

  if (origin) {
    if (origin !== env.ALLOWED_FRONTEND_ORIGIN) {
      next(new ForbiddenError('Invalid request origin'));
      return;
    }
    next();
    return;
  }

  if (referer) {
    try {
      const refererOrigin = new URL(referer).origin;
      if (refererOrigin !== env.ALLOWED_FRONTEND_ORIGIN) {
        next(new ForbiddenError('Invalid request referer'));
        return;
      }
      next();
      return;
    } catch {
      next(new ForbiddenError('Invalid request referer'));
      return;
    }
  }

  if (env.NODE_ENV === 'production') {
    next(new ForbiddenError('Origin or Referer header is required'));
    return;
  }

  next();
}
