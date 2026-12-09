import type { NextFunction, Request, Response } from 'express';
import type { SafeUser } from '../../domain/entities/User.js';
import { AccountStatus, RegistrationStatus, Role } from '../../domain/enums/UserEnums.js';
import { ForbiddenError, UnauthorizedError } from '../../domain/errors/AppError.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { TokenService } from '../../infrastructure/security/TokenService.js';

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
    }
  }
}

export function createAuthenticateMiddleware(
  tokenService: TokenService,
  userRepository: IUserRepository,
) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token: unknown = req.cookies?.['accessToken'];
    if (typeof token !== 'string' || !token) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    const payload = tokenService.verifyAccessToken(token);
    const user = await userRepository.findById(payload.sub);

    if (!user) {
      next(new UnauthorizedError('User no longer exists'));
      return;
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      next(new ForbiddenError('Account is suspended or inactive'));
      return;
    }

    if (user.role === Role.STUDENT && user.registrationStatus !== RegistrationStatus.APPROVED) {
      next(new ForbiddenError('Student registration is not approved'));
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
      registrationStatus: user.registrationStatus,
    };

    next();
  };
}
