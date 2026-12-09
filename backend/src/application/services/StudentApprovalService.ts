import type { AuditActor } from '../../domain/entities/AuditLog.js';
import type { PendingStudentView } from '../../domain/entities/Student.js';
import { AuditAction, AuditTargetType } from '../../domain/enums/AuditEnums.js';
import { RegistrationStatus } from '../../domain/enums/UserEnums.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IBranchRepository } from '../../domain/repositories/IBranchRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { AuditLogService } from './AuditLogService.js';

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
    private readonly auditLogService: AuditLogService,
  ) {}

  public async getPendingRegistrations(): Promise<PendingStudentView[]> {
    return this.studentRepository.findPending();
  }

  public async approveRegistration(
    studentId: string,
    actor: AuditActor,
  ): Promise<ApprovalResult> {
    const result = await this.transactionManager.runInTransaction(async (tx) => {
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

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_APPROVED,
      performedBy: actor,
      target: {
        id: result.studentId,
        type: AuditTargetType.STUDENT,
        name: result.fullName,
      },
      description: `${result.fullName} approved`,
      changes: {
        registrationStatus: {
          oldValue: RegistrationStatus.PENDING,
          newValue: RegistrationStatus.APPROVED,
        },
        rollNumber: {
          oldValue: null,
          newValue: result.rollNumber,
        },
      },
      metadata: {
        branchName: result.branchName,
      },
    });

    return result;
  }

  public async rejectRegistration(
    studentId: string,
    actor: AuditActor,
  ): Promise<RejectionResult> {
    const result = await this.transactionManager.runInTransaction(async (tx) => {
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

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_REJECTED,
      performedBy: actor,
      target: {
        id: result.studentId,
        type: AuditTargetType.STUDENT,
        name: result.fullName,
      },
      description: `${result.fullName} rejected`,
      changes: {
        registrationStatus: {
          oldValue: RegistrationStatus.PENDING,
          newValue: RegistrationStatus.REJECTED,
        },
      },
    });

    return result;
  }
}
