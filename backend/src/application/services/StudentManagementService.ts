import type { AuditActor } from '../../domain/entities/AuditLog.js';
import type {
  PaginatedStudentsResult,
  StudentDetailView,
  StudentDirectoryQuery,
} from '../../domain/entities/Student.js';
import { AuditAction, AuditTargetType } from '../../domain/enums/AuditEnums.js';
import { AccountStatus, RegistrationStatus, Role } from '../../domain/enums/UserEnums.js';
import { ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/IRefreshTokenRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { AuditLogService } from './AuditLogService.js';

export interface UpdateStudentProfileCommand {
  fullName: string;
  email: string;
  phone: string;
}

interface PreviousProfileValues {
  fullName: string;
  email: string;
  phone: string;
}

export class StudentManagementService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly userRepository: IUserRepository,
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    private readonly transactionManager: ITransactionManager,
    private readonly auditLogService: AuditLogService,
  ) {}

  private async recordProfileUpdateEvents(
    oldValues: PreviousProfileValues,
    updated: StudentDetailView,
    actor: AuditActor,
  ): Promise<void> {
    const isSelf = actor.role === Role.STUDENT;
    const target = {
      id: updated.id,
      type: AuditTargetType.STUDENT,
      name: updated.fullName,
    };

    if (oldValues.fullName !== updated.fullName) {
      await this.auditLogService.recordEvent({
        action: AuditAction.STUDENT_NAME_UPDATED,
        performedBy: actor,
        target,
        description: isSelf
          ? `${updated.fullName} changed name`
          : `Admin updated ${updated.fullName}'s name`,
        changes: {
          name: {
            oldValue: oldValues.fullName,
            newValue: updated.fullName,
          },
        },
      });
    }

    if (oldValues.email !== updated.email) {
      await this.auditLogService.recordEvent({
        action: AuditAction.STUDENT_EMAIL_UPDATED,
        performedBy: actor,
        target,
        description: isSelf
          ? `${updated.fullName} changed email`
          : `Admin updated ${updated.fullName}'s email`,
        changes: {
          email: {
            oldValue: oldValues.email,
            newValue: updated.email,
          },
        },
      });
    }

    if (oldValues.phone !== updated.phone) {
      await this.auditLogService.recordEvent({
        action: AuditAction.STUDENT_PHONE_UPDATED,
        performedBy: actor,
        target,
        description: isSelf
          ? `${updated.fullName} changed phone number`
          : `Admin updated ${updated.fullName}'s phone number`,
        changes: {
          phone: {
            oldValue: oldValues.phone,
            newValue: updated.phone,
          },
        },
      });
    }
  }

  public async getDirectory(query: StudentDirectoryQuery): Promise<PaginatedStudentsResult> {
    return this.studentRepository.findDirectory(query);
  }

  public async getStudentById(studentId: string): Promise<StudentDetailView> {
    const student = await this.studentRepository.findDetailById(studentId);
    if (!student) {
      throw new NotFoundError('Student not found');
    }
    return student;
  }

  public async getMyProfile(userId: string): Promise<StudentDetailView> {
    const student = await this.studentRepository.findDetailByUserId(userId);
    if (!student) {
      throw new NotFoundError('Student profile not found');
    }
    return student;
  }

  public async updateStudentByAdmin(
    studentId: string,
    input: UpdateStudentProfileCommand,
    actor: AuditActor,
  ): Promise<StudentDetailView> {
    const { updated, oldValues } = await this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user || user.accountStatus === AccountStatus.DELETED) {
        throw new NotFoundError('Student not found');
      }

      if (user.registrationStatus !== RegistrationStatus.APPROVED) {
        throw new ConflictError('Only approved students can be edited');
      }

      const previous: PreviousProfileValues = {
        fullName: student.fullName,
        email: user.email,
        phone: student.phone,
      };

      const normalizedEmail = input.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const duplicate = await this.userRepository.findByEmail(normalizedEmail, tx);
        if (duplicate && duplicate.id !== user.id) {
          throw new ConflictError('An account with this email already exists');
        }
        await this.userRepository.updateEmail(user.id, normalizedEmail, tx);
      }

      const normalizedPhone = input.phone.trim();
      if (normalizedPhone !== student.phone) {
        const duplicatePhone = await this.studentRepository.findByPhone(normalizedPhone, tx);
        if (duplicatePhone && duplicatePhone.id !== student.id) {
          throw new ConflictError('An account with this phone number already exists');
        }
      }

      await this.studentRepository.updateProfile(
        student.id,
        {
          fullName: input.fullName.trim(),
          phone: normalizedPhone,
        },
        tx,
      );

      const refreshed = await this.studentRepository.findDetailById(student.id, tx);
      if (!refreshed) {
        throw new NotFoundError('Student not found');
      }

      return { updated: refreshed, oldValues: previous };
    });

    await this.recordProfileUpdateEvents(oldValues, updated, actor);
    return updated;
  }

  public async updateMyProfile(
    userId: string,
    input: UpdateStudentProfileCommand,
  ): Promise<StudentDetailView> {
    const { updated, oldValues } = await this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findByUserId(userId, tx);
      if (!student) {
        throw new NotFoundError('Student profile not found');
      }

      const user = await this.userRepository.findById(userId, tx);
      if (!user || user.accountStatus === AccountStatus.DELETED) {
        throw new NotFoundError('Student profile not found');
      }

      if (user.registrationStatus !== RegistrationStatus.APPROVED) {
        throw new ConflictError('Only approved students can update their profile');
      }

      const previous: PreviousProfileValues = {
        fullName: student.fullName,
        email: user.email,
        phone: student.phone,
      };

      const normalizedEmail = input.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const duplicate = await this.userRepository.findByEmail(normalizedEmail, tx);
        if (duplicate && duplicate.id !== user.id) {
          throw new ConflictError('An account with this email already exists');
        }
        await this.userRepository.updateEmail(user.id, normalizedEmail, tx);
      }

      const normalizedPhone = input.phone.trim();
      if (normalizedPhone !== student.phone) {
        const duplicatePhone = await this.studentRepository.findByPhone(normalizedPhone, tx);
        if (duplicatePhone && duplicatePhone.id !== student.id) {
          throw new ConflictError('An account with this phone number already exists');
        }
      }

      await this.studentRepository.updateProfile(
        student.id,
        {
          fullName: input.fullName.trim(),
          phone: normalizedPhone,
        },
        tx,
      );

      const refreshed = await this.studentRepository.findDetailByUserId(userId, tx);
      if (!refreshed) {
        throw new NotFoundError('Student profile not found');
      }

      return { updated: refreshed, oldValues: previous };
    });

    await this.recordProfileUpdateEvents(oldValues, updated, {
      userId,
      name: updated.fullName,
      role: Role.STUDENT,
    });
    return updated;
  }

  public async suspendStudent(
    studentId: string,
    reason: string,
    actor: AuditActor,
  ): Promise<StudentDetailView> {
    const trimmedReason = reason.trim();

    const updated = await this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user || user.accountStatus === AccountStatus.DELETED) {
        throw new NotFoundError('Student not found');
      }

      if (user.registrationStatus !== RegistrationStatus.APPROVED) {
        throw new ConflictError('Only approved students can be suspended');
      }

      if (user.accountStatus !== AccountStatus.ACTIVE) {
        throw new ConflictError('Only active students can be suspended');
      }

      const now = new Date();
      await this.userRepository.updateAccountStatus(user.id, AccountStatus.SUSPENDED, null, tx);
      await this.studentRepository.updateSuspension(student.id, trimmedReason, now, tx);
      await this.refreshTokenRepository.revokeAllByUserId(user.id, now, tx);

      const refreshed = await this.studentRepository.findDetailById(student.id, tx);
      if (!refreshed) {
        throw new NotFoundError('Student not found');
      }

      return refreshed;
    });

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_SUSPENDED,
      performedBy: actor,
      target: {
        id: updated.id,
        type: AuditTargetType.STUDENT,
        name: updated.fullName,
      },
      description: `${updated.fullName} suspended`,
      changes: {
        accountStatus: {
          oldValue: AccountStatus.ACTIVE,
          newValue: AccountStatus.SUSPENDED,
        },
      },
      metadata: {
        suspensionReason: trimmedReason,
      },
    });

    return updated;
  }

  public async reactivateStudent(
    studentId: string,
    actor: AuditActor,
  ): Promise<StudentDetailView> {
    const updated = await this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user) {
        throw new NotFoundError('Student not found');
      }

      if (user.accountStatus === AccountStatus.DELETED) {
        throw new ConflictError('Deleted student accounts cannot be reactivated');
      }

      if (user.accountStatus !== AccountStatus.SUSPENDED) {
        throw new ConflictError('Only suspended students can be reactivated');
      }

      await this.userRepository.updateAccountStatus(user.id, AccountStatus.ACTIVE, null, tx);
      await this.studentRepository.updateSuspension(student.id, null, null, tx);

      const refreshed = await this.studentRepository.findDetailById(student.id, tx);
      if (!refreshed) {
        throw new NotFoundError('Student not found');
      }

      return refreshed;
    });

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_REACTIVATED,
      performedBy: actor,
      target: {
        id: updated.id,
        type: AuditTargetType.STUDENT,
        name: updated.fullName,
      },
      description: `${updated.fullName} reactivated`,
      changes: {
        accountStatus: {
          oldValue: AccountStatus.SUSPENDED,
          newValue: AccountStatus.ACTIVE,
        },
      },
    });

    return updated;
  }

  public async deleteStudent(studentId: string, actor: AuditActor): Promise<void> {
    const deletedInfo = await this.transactionManager.runInTransaction(async (tx) => {
      const student = await this.studentRepository.findById(studentId, tx);
      if (!student) {
        throw new NotFoundError('Student not found');
      }

      const user = await this.userRepository.findById(student.userId, tx);
      if (!user) {
        throw new NotFoundError('Student not found');
      }

      if (user.accountStatus === AccountStatus.DELETED) {
        throw new ConflictError('Student account is already deleted');
      }

      if (user.registrationStatus !== RegistrationStatus.APPROVED) {
        throw new ConflictError('Only approved students can be deleted');
      }

      const previousStatus = user.accountStatus;
      const now = new Date();
      await this.userRepository.updateAccountStatus(user.id, AccountStatus.DELETED, now, tx);
      await this.refreshTokenRepository.revokeAllByUserId(user.id, now, tx);

      return {
        studentId: student.id,
        fullName: student.fullName,
        previousStatus,
        deletedAt: now.toISOString(),
      };
    });

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_DELETED,
      performedBy: actor,
      target: {
        id: deletedInfo.studentId,
        type: AuditTargetType.STUDENT,
        name: deletedInfo.fullName,
      },
      description: `${deletedInfo.fullName} deleted`,
      changes: {
        accountStatus: {
          oldValue: deletedInfo.previousStatus,
          newValue: AccountStatus.DELETED,
        },
      },
      metadata: {
        deletedAt: deletedInfo.deletedAt,
      },
    });
  }
}
