import type { CreateRefreshTokenInput, RefreshTokenEntity } from '../entities/RefreshToken.js';
import type { TransactionContext } from './ITransactionManager.js';

export interface IRefreshTokenRepository {
  create(input: CreateRefreshTokenInput, tx?: TransactionContext): Promise<RefreshTokenEntity>;
  findByTokenHash(tokenHash: string, tx?: TransactionContext): Promise<RefreshTokenEntity | null>;
  revokeById(id: string, revokedAt: Date, tx?: TransactionContext): Promise<void>;
  revokeByTokenHash(tokenHash: string, revokedAt: Date, tx?: TransactionContext): Promise<void>;
  revokeAllByUserId(userId: string, revokedAt: Date, tx?: TransactionContext): Promise<void>;
}
