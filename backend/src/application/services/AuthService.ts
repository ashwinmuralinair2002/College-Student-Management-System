import { toSafeUser, type SafeUser, type UserEntity } from '../../domain/entities/User.js';
import { AccountStatus, RegistrationStatus, Role } from '../../domain/enums/UserEnums.js';
import { ForbiddenError, UnauthorizedError } from '../../domain/errors/AppError.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/IRefreshTokenRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { PasswordService } from '../../infrastructure/security/PasswordService.js';
import type { TokenService } from '../../infrastructure/security/TokenService.js';

export interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly studentRepository: IStudentRepository,
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    private readonly transactionManager: ITransactionManager,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  private async assertUserEligibleForAuth(user: UserEntity): Promise<void> {
    if (user.accountStatus === AccountStatus.SUSPENDED) {
      if (user.role === Role.STUDENT) {
        const student = await this.studentRepository.findByUserId(user.id);
        const reason = student?.suspensionReason ?? 'No reason provided';
        throw new ForbiddenError(
          `Your account has been suspended. Reason: ${reason}`,
          'ACCOUNT_SUSPENDED',
          { suspensionReason: reason },
        );
      }
      throw new ForbiddenError('Account is suspended');
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenError('Account is deleted or inactive');
    }

    if (user.role === Role.STUDENT && user.registrationStatus !== RegistrationStatus.APPROVED) {
      throw new ForbiddenError('Student registration is not approved');
    }
  }

  public async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const passwordValid = await this.passwordService.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    await this.assertUserEligibleForAuth(user);

    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.role,
    });
    const refreshToken = this.tokenService.generateRefreshToken();
    const tokenHash = this.tokenService.hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await this.refreshTokenRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      user: toSafeUser(user),
      accessToken,
      refreshToken,
    };
  }

  public async refresh(rawRefreshToken: string): Promise<AuthResult> {
    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);

    return this.transactionManager.runInTransaction(async (tx) => {
      const existingToken = await this.refreshTokenRepository.findByTokenHash(tokenHash, tx);
      if (!existingToken || existingToken.revokedAt !== null) {
        throw new UnauthorizedError('Invalid or revoked refresh token');
      }

      if (existingToken.expiresAt.getTime() <= Date.now()) {
        throw new UnauthorizedError('Refresh token expired');
      }

      const user = await this.userRepository.findById(existingToken.userId, tx);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      await this.assertUserEligibleForAuth(user);

      await this.refreshTokenRepository.revokeById(existingToken.id, new Date(), tx);

      const newRefreshToken = this.tokenService.generateRefreshToken();
      const newTokenHash = this.tokenService.hashRefreshToken(newRefreshToken);
      const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

      await this.refreshTokenRepository.create(
        {
          userId: user.id,
          tokenHash: newTokenHash,
          expiresAt,
        },
        tx,
      );

      const accessToken = this.tokenService.signAccessToken({
        sub: user.id,
        role: user.role,
      });

      return {
        user: toSafeUser(user),
        accessToken,
        refreshToken: newRefreshToken,
      };
    });
  }

  public async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }

    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    await this.refreshTokenRepository.revokeByTokenHash(tokenHash, new Date());
  }

  public async getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    await this.assertUserEligibleForAuth(user);
    return toSafeUser(user);
  }
}
