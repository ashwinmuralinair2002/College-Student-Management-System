import type { CookieOptions, Request, Response } from 'express';
import type { AuthService } from '../../application/services/AuthService.js';
import type { StudentRegistrationService } from '../../application/services/StudentRegistrationService.js';
import { UnauthorizedError } from '../../domain/errors/AppError.js';
import { env } from '../../infrastructure/config/env.js';
import type { LoginInput, RegisterStudentInput } from '../validators/auth.validator.js';

const ACCESS_COOKIE_MAX_AGE_MS = 15 * 60 * 1000;
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly studentRegistrationService: StudentRegistrationService,
  ) {}

  private getAccessCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
      maxAge: ACCESS_COOKIE_MAX_AGE_MS,
    };
  }

  private getRefreshCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/api/v1/auth',
      maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    };
  }

  public login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body as LoginInput;
    const result = await this.authService.login(email, password);

    res.cookie('accessToken', result.accessToken, this.getAccessCookieOptions());
    res.cookie('refreshToken', result.refreshToken, this.getRefreshCookieOptions());

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  };

  public refresh = async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken: unknown = req.cookies?.['refreshToken'];
    if (typeof rawRefreshToken !== 'string' || !rawRefreshToken) {
      throw new UnauthorizedError('Refresh token missing');
    }

    const result = await this.authService.refresh(rawRefreshToken);

    res.cookie('accessToken', result.accessToken, this.getAccessCookieOptions());
    res.cookie('refreshToken', result.refreshToken, this.getRefreshCookieOptions());

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  };

  public logout = async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken: unknown = req.cookies?.['refreshToken'];
    const token = typeof rawRefreshToken === 'string' ? rawRefreshToken : undefined;

    await this.authService.logout(token);

    res.clearCookie('accessToken', {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
    });
    res.clearCookie('refreshToken', {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/api/v1/auth',
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  };

  public me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const user = await this.authService.getCurrentUser(req.user.id);
    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  };

  public register = async (req: Request, res: Response): Promise<void> => {
    const { fullName, phone, email, branchId, password } =
      req.body as RegisterStudentInput;

    const result = await this.studentRegistrationService.register({
      fullName,
      phone,
      email,
      branchId,
      password,
    });

    res.status(201).json({
      success: true,
      message: result.message,
    });
  };
}
