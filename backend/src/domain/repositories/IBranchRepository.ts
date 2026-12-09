import type { BranchEntity, BranchWithStudentCount } from '../entities/Branch.js';
import type { TransactionContext } from './ITransactionManager.js';

export interface AllocatedRollNumber {
  branch: BranchEntity;
  rollNumber: number;
}

export interface IBranchRepository {
  findAll(tx?: TransactionContext): Promise<BranchEntity[]>;
  findAllWithStudentCount(tx?: TransactionContext): Promise<BranchWithStudentCount[]>;
  findActive(tx?: TransactionContext): Promise<BranchEntity[]>;
  findById(id: string, tx?: TransactionContext): Promise<BranchEntity | null>;
  findByNameInsensitive(name: string, tx?: TransactionContext): Promise<BranchEntity | null>;
  create(name: string, tx?: TransactionContext): Promise<BranchEntity>;
  updateName(id: string, name: string, tx?: TransactionContext): Promise<BranchEntity | null>;
  updateStatus(id: string, isActive: boolean, tx?: TransactionContext): Promise<BranchEntity | null>;
  allocateNextRollNumber(branchId: string, tx: TransactionContext): Promise<AllocatedRollNumber | null>;
  hasAssociatedStudents(branchId: string, tx?: TransactionContext): Promise<boolean>;
  deleteById(id: string, tx?: TransactionContext): Promise<boolean>;
}
