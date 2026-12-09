import type {
  PaginatedStudentsResult,
  StudentDetailView,
  StudentDirectoryQuery,
} from '../../domain/entities/Student.js';
import { AccountStatus, RegistrationStatus } from '../../domain/enums/UserEnums.js';
import { ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/IRefreshTokenRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';

export interface UpdateStudentProfileCommand {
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
  ) {}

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
  ): Promise<StudentDetailView> {
    return this.transactionManager.runInTransaction(async (tx) => {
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

      const updated = await this.studentRepository.findDetailById(student.id, tx);
      if (!updated) {
        throw new NotFoundError('Student not found');
      }

      return updated;
    });
  }

  public async updateMyProfile(
    userId: string,
    input: UpdateStudentProfileCommand,
  ): Promise<StudentDetailView> {
    return this.transactionManager.runInTransaction(async (tx) => {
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

      const updated = await this.studentRepository.findDetailByUserId(userId, tx);
      if (!updated) {
        throw new NotFoundError('Student profile not found');
      }

      return updated;
    });
  }

  public async suspendStudent(studentId: string, reason: string): Promise<StudentDetailView> {
    return this.transactionManager.runInTransaction(async (tx) => {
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
      await this.studentRepository.updateSuspension(student.id, reason.trim(), now, tx);
      await this.refreshTokenRepository.revokeAllByUserId(user.id, now, tx);

      const updated = await this.studentRepository.findDetailById(student.id, tx);
      if (!updated) {
        throw new NotFoundError('Student not found');
      }

      return updated;
    });
  }

  public async reactivateStudent(studentId: string): Promise<StudentDetailView> {
    return this.transactionManager.runInTransaction(async (tx) => {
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

      const updated = await this.studentRepository.findDetailById(student.id, tx);
      if (!updated) {
        throw new NotFoundError('Student not found');
      }

      return updated;
    });
  }

  public async deleteStudent(studentId: string): Promise<void> {
    await this.transactionManager.runInTransaction(async (tx) => {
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

      const now = new Date();
      await this.userRepository.updateAccountStatus(user.id, AccountStatus.DELETED, now, tx);
      await this.refreshTokenRepository.revokeAllByUserId(user.id, now, tx);
    });
  }
}
