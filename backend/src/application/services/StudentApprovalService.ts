import type { PendingStudentView } from '../../domain/entities/Student.js';
import { RegistrationStatus } from '../../domain/enums/UserEnums.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IBranchRepository } from '../../domain/repositories/IBranchRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';

export interface ApprovalResult {
  studentId: string;
  fullName: string;
  branchName: string;
  rollNumber: number;
  registrationStatus: RegistrationStatus;
}

export interface RejectionResult {
  studentId: string;
  fullName: string;
  registrationStatus: RegistrationStatus;
}

export class StudentApprovalService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly userRepository: IUserRepository,
    private readonly branchRepository: IBranchRepository,
    private readonly transactionManager: ITransactionManager,
  ) {}

  public async getPendingRegistrations(): Promise<PendingStudentView[]> {
    return this.studentRepository.findPending();
  }

  public async approveRegistration(studentId: string): Promise<ApprovalResult> {
    return this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student registration not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user) {
        throw new NotFoundError('User account not found');
      }

      if (user.registrationStatus !== RegistrationStatus.PENDING) {
        throw new ConflictError('Only pending registrations can be approved');
      }

      const allocated = await this.branchRepository.allocateNextRollNumber(student.branchId, tx);
      if (!allocated) {
        throw new NotFoundError('Requested branch not found');
      }

      if (!allocated.branch.isActive) {
        throw new BadRequestError('Cannot approve registration for an inactive branch');
      }

      await this.studentRepository.assignRollNumber(student.id, allocated.rollNumber, tx);
      await this.userRepository.updateRegistrationStatus(user.id, RegistrationStatus.APPROVED, tx);

      return {
        studentId: student.id,
        fullName: student.fullName,
        branchName: allocated.branch.name,
        rollNumber: allocated.rollNumber,
        registrationStatus: RegistrationStatus.APPROVED,
      };
    });
  }

  public async rejectRegistration(studentId: string): Promise<RejectionResult> {
    return this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student registration not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user) {
        throw new NotFoundError('User account not found');
      }

      if (user.registrationStatus !== RegistrationStatus.PENDING) {
        throw new ConflictError('Only pending registrations can be rejected');
      }

      await this.userRepository.updateRegistrationStatus(user.id, RegistrationStatus.REJECTED, tx);

      return {
        studentId: student.id,
        fullName: student.fullName,
        registrationStatus: RegistrationStatus.REJECTED,
      };
    });
  }
}
