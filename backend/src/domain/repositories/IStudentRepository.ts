import type { CreateStudentInput, PendingStudentView, StudentEntity } from '../entities/Student.js';
import type { TransactionContext } from './ITransactionManager.js';

export interface IStudentRepository {
  create(input: CreateStudentInput, tx?: TransactionContext): Promise<StudentEntity>;
  findPending(tx?: TransactionContext): Promise<PendingStudentView[]>;
  findById(id: string, tx?: TransactionContext): Promise<StudentEntity | null>;
  assignRollNumber(id: string, rollNumber: number, tx?: TransactionContext): Promise<StudentEntity | null>;
}
