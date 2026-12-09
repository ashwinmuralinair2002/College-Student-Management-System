import type {
  CreateStudentInput,
  PaginatedStudentsResult,
  PendingStudentView,
  StudentDetailView,
  StudentDirectoryQuery,
  StudentEntity,
} from '../entities/Student.js';
import type { TransactionContext } from './ITransactionManager.js';

export interface IStudentRepository {
  create(input: CreateStudentInput, tx?: TransactionContext): Promise<StudentEntity>;
  findPending(tx?: TransactionContext): Promise<PendingStudentView[]>;
  findDirectory(query: StudentDirectoryQuery, tx?: TransactionContext): Promise<PaginatedStudentsResult>;
  findById(id: string, tx?: TransactionContext): Promise<StudentEntity | null>;
  findByUserId(userId: string, tx?: TransactionContext): Promise<StudentEntity | null>;
  findByPhone(phone: string, tx?: TransactionContext): Promise<StudentEntity | null>;
  findDetailById(id: string, tx?: TransactionContext): Promise<StudentDetailView | null>;
  findDetailByUserId(userId: string, tx?: TransactionContext): Promise<StudentDetailView | null>;
  assignRollNumber(id: string, rollNumber: number, tx?: TransactionContext): Promise<StudentEntity | null>;
  updateProfile(
    id: string,
    input: { fullName: string; phone: string },
    tx?: TransactionContext,
  ): Promise<void>;
  updateSuspension(
    id: string,
    reason: string | null,
    suspendedAt: Date | null,
    tx?: TransactionContext,
  ): Promise<void>;
}
