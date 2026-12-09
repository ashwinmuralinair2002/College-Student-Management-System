import { AuditTargetType, AuditAction } from '../../domain/enums/AuditEnums.js';
import { RegistrationStatus, Role } from '../../domain/enums/UserEnums.js';
import { BadRequestError, ConflictError } from '../../domain/errors/AppError.js';
import type { IBranchRepository } from '../../domain/repositories/IBranchRepository.js';
import type { IStudentRepository } from '../../domain/repositories/IStudentRepository.js';
import type { ITransactionManager } from '../../domain/repositories/ITransactionManager.js';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { PasswordService } from '../../infrastructure/security/PasswordService.js';
import type { AuditLogService } from './AuditLogService.js';

export interface RegisterStudentCommand {
  fullName: string;
  phone: string;
  email: string;
  branchId: string;
  password: string;
}

export class StudentRegistrationService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly studentRepository: IStudentRepository,
    private readonly branchRepository: IBranchRepository,
    private readonly transactionManager: ITransactionManager,
    private readonly passwordService: PasswordService,
    private readonly auditLogService: AuditLogService,
  ) {}

  public async register(input: RegisterStudentCommand): Promise<{ message: string }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const normalizedPhone = input.phone.trim();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    const existingPhone = await this.studentRepository.findByPhone(normalizedPhone);
    if (existingPhone) {
      throw new ConflictError('An account with this phone number already exists');
    }

    const branch = await this.branchRepository.findById(input.branchId);
    if (!branch || !branch.isActive) {
      throw new BadRequestError('Selected branch does not exist or is inactive');
    }

    const passwordHash = await this.passwordService.hash(input.password);

    const created = await this.transactionManager.runInTransaction(async (tx) => {
      const user = await this.userRepository.createStudentUser(
        {
          email: normalizedEmail,
          passwordHash,
        },
        tx,
      );

      const student = await this.studentRepository.create(
        {
          userId: user.id,
          branchId: branch.id,
          fullName: input.fullName.trim(),
          phone: normalizedPhone,
        },
        tx,
      );

      return {
        userId: user.id,
        studentId: student.id,
        fullName: student.fullName,
      };
    });

    await this.auditLogService.recordEvent({
      action: AuditAction.STUDENT_REGISTERED,
      performedBy: {
        userId: created.userId,
        name: created.fullName,
        role: Role.STUDENT,
      },
      target: {
        id: created.studentId,
        type: AuditTargetType.STUDENT,
        name: created.fullName,
      },
      description: `${created.fullName} registered`,
      changes: {},
      metadata: {
        registrationStatus: RegistrationStatus.PENDING,
        branchName: branch.name,
      },
    });

    return {
      message:
        'Your registration has been submitted successfully. Please wait for administrator approval before logging in.',
    };
  }
}
