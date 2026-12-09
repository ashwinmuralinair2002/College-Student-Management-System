import type { UserEntity } from '../entities/User.js';
import type { RegistrationStatus } from '../enums/UserEnums.js';
import type { TransactionContext } from './ITransactionManager.js';

export interface CreateStudentUserInput {
  email: string;
  passwordHash: string;
}

export interface IUserRepository {
  findByEmail(email: string, tx?: TransactionContext): Promise<UserEntity | null>;
  findById(id: string, tx?: TransactionContext): Promise<UserEntity | null>;
  createStudentUser(input: CreateStudentUserInput, tx?: TransactionContext): Promise<UserEntity>;
  updateRegistrationStatus(
    id: string,
    status: RegistrationStatus,
    tx?: TransactionContext,
  ): Promise<void>;
}
