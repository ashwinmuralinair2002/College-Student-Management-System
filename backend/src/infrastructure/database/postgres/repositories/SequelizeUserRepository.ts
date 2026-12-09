import type { UserEntity } from '../../../../domain/entities/User.js';
import { AccountStatus, RegistrationStatus, Role } from '../../../../domain/enums/UserEnums.js';
import type { TransactionContext } from '../../../../domain/repositories/ITransactionManager.js';
import type {
  CreateStudentUserInput,
  IUserRepository,
} from '../../../../domain/repositories/IUserRepository.js';
import { UserModel } from '../models/UserModel.js';
import { unwrapSequelizeTransaction } from './SequelizeTransactionManager.js';

export class SequelizeUserRepository implements IUserRepository {
  private toEntity(model: UserModel): UserEntity {
    return {
      id: model.id,
      email: model.email,
      passwordHash: model.passwordHash,
      role: model.role,
      accountStatus: model.accountStatus,
      registrationStatus: model.registrationStatus,
      deletedAt: model.deletedAt,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }

  public async findByEmail(email: string, tx?: TransactionContext): Promise<UserEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const user = await UserModel.findOne({
      where: { email: email.trim().toLowerCase() },
      ...(transaction ? { transaction } : {}),
    });

    return user ? this.toEntity(user) : null;
  }

  public async findById(id: string, tx?: TransactionContext): Promise<UserEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const user = await UserModel.findByPk(id, {
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    return user ? this.toEntity(user) : null;
  }

  public async createStudentUser(
    input: CreateStudentUserInput,
    tx?: TransactionContext,
  ): Promise<UserEntity> {
    const transaction = unwrapSequelizeTransaction(tx);
    const created = await UserModel.create(
      {
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        role: Role.STUDENT,
        accountStatus: AccountStatus.ACTIVE,
        registrationStatus: RegistrationStatus.PENDING,
      },
      transaction ? { transaction } : undefined,
    );

    return this.toEntity(created);
  }

  public async updateEmail(
    id: string,
    email: string,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await UserModel.update(
      { email: email.trim().toLowerCase() },
      {
        where: { id },
        ...(transaction ? { transaction } : {}),
      },
    );
  }

  public async updateRegistrationStatus(
    id: string,
    status: RegistrationStatus,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await UserModel.update(
      { registrationStatus: status },
      {
        where: { id },
        ...(transaction ? { transaction } : {}),
      },
    );
  }

  public async updateAccountStatus(
    id: string,
    status: AccountStatus,
    deletedAt: Date | null,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await UserModel.update(
      { accountStatus: status, deletedAt },
      {
        where: { id },
        ...(transaction ? { transaction } : {}),
      },
    );
  }
}
