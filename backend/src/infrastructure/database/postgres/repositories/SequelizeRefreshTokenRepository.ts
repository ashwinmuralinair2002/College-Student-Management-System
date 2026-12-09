import type {
  CreateRefreshTokenInput,
  RefreshTokenEntity,
} from '../../../../domain/entities/RefreshToken.js';
import type { IRefreshTokenRepository } from '../../../../domain/repositories/IRefreshTokenRepository.js';
import type { TransactionContext } from '../../../../domain/repositories/ITransactionManager.js';
import { RefreshTokenModel } from '../models/RefreshTokenModel.js';
import { unwrapSequelizeTransaction } from './SequelizeTransactionManager.js';

export class SequelizeRefreshTokenRepository implements IRefreshTokenRepository {
  private toEntity(model: RefreshTokenModel): RefreshTokenEntity {
    return {
      id: model.id,
      userId: model.userId,
      tokenHash: model.tokenHash,
      expiresAt: model.expiresAt,
      revokedAt: model.revokedAt,
      createdAt: model.createdAt,
    };
  }

  public async create(
    input: CreateRefreshTokenInput,
    tx?: TransactionContext,
  ): Promise<RefreshTokenEntity> {
    const transaction = unwrapSequelizeTransaction(tx);
    const created = await RefreshTokenModel.create(
      {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
      transaction ? { transaction } : undefined,
    );

    return this.toEntity(created);
  }

  public async findByTokenHash(
    tokenHash: string,
    tx?: TransactionContext,
  ): Promise<RefreshTokenEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const record = await RefreshTokenModel.findOne({
      where: { tokenHash },
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    return record ? this.toEntity(record) : null;
  }

  public async revokeById(
    id: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await RefreshTokenModel.update(
      { revokedAt },
      {
        where: { id, revokedAt: null },
        ...(transaction ? { transaction } : {}),
      },
    );
  }

  public async revokeByTokenHash(
    tokenHash: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await RefreshTokenModel.update(
      { revokedAt },
      {
        where: { tokenHash, revokedAt: null },
        ...(transaction ? { transaction } : {}),
      },
    );
  }

  public async revokeAllByUserId(
    userId: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await RefreshTokenModel.update(
      { revokedAt },
      {
        where: { userId, revokedAt: null },
        ...(transaction ? { transaction } : {}),
      },
    );
  }
}
