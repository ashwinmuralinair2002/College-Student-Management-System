import type { Request, Response } from 'express';
import type { StudentApprovalService } from '../../application/services/StudentApprovalService.js';
import type { StudentManagementService } from '../../application/services/StudentManagementService.js';
import type { AuditActor } from '../../domain/entities/AuditLog.js';
import { AccountStatus } from '../../domain/enums/UserEnums.js';
import { UnauthorizedError } from '../../domain/errors/AppError.js';
import type {
  StudentDirectoryQueryInput,
  StudentIdParam,
  SuspendStudentInput,
  UpdateStudentProfileInput,
} from '../validators/student.validator.js';

export class StudentController {
  constructor(
    private readonly studentApprovalService: StudentApprovalService,
    private readonly studentManagementService: StudentManagementService,
  ) {}

  private getActor(req: Request): AuditActor {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    return {
      userId: req.user.id,
      name: req.user.email,
      role: req.user.role,
    };
  }

  public getPending = async (_req: Request, res: Response): Promise<void> => {
    const students = await this.studentApprovalService.getPendingRegistrations();
    res.status(200).json({
      success: true,
      data: {
        students,
      },
    });
  };

  public approve = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    const result = await this.studentApprovalService.approveRegistration(id, this.getActor(req));

    res.status(200).json({
      success: true,
      message: `Student approved with roll number ${result.rollNumber}`,
      data: {
        student: result,
      },
    });
  };

  public reject = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    const result = await this.studentApprovalService.rejectRegistration(id, this.getActor(req));

    res.status(200).json({
      success: true,
      message: 'Student registration rejected',
      data: {
        student: result,
      },
    });
  };

  public getDirectory = async (_req: Request, res: Response): Promise<void> => {
    const query = res.locals['validatedQuery'] as StudentDirectoryQueryInput;
    const result = await this.studentManagementService.getDirectory({
      page: query.page,
      limit: query.limit,
      ...(query.search ? { search: query.search } : {}),
      ...(query.branchId ? { branchId: query.branchId } : {}),
      ...(query.accountStatus
        ? { accountStatus: query.accountStatus as AccountStatus.ACTIVE | AccountStatus.SUSPENDED }
        : {}),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    const student = await this.studentManagementService.getStudentById(id);

    res.status(200).json({
      success: true,
      data: {
        student,
      },
    });
  };

  public getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const student = await this.studentManagementService.getMyProfile(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        student,
      },
    });
  };

  public updateByAdmin = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    const { fullName, email, phone } = req.body as UpdateStudentProfileInput;

    const student = await this.studentManagementService.updateStudentByAdmin(
      id,
      { fullName, email, phone },
      this.getActor(req),
    );

    res.status(200).json({
      success: true,
      message: 'Student details updated successfully',
      data: {
        student,
      },
    });
  };

  public updateMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { fullName, email, phone } = req.body as UpdateStudentProfileInput;

    const student = await this.studentManagementService.updateMyProfile(req.user.id, {
      fullName,
      email,
      phone,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        student,
      },
    });
  };

  public suspend = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    const { reason } = req.body as SuspendStudentInput;

    const student = await this.studentManagementService.suspendStudent(
      id,
      reason,
      this.getActor(req),
    );

    res.status(200).json({
      success: true,
      message: 'Student account suspended',
      data: {
        student,
      },
    });
  };

  public reactivate = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;

    const student = await this.studentManagementService.reactivateStudent(id, this.getActor(req));

    res.status(200).json({
      success: true,
      message: 'Student account reactivated',
      data: {
        student,
      },
    });
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as StudentIdParam;
    await this.studentManagementService.deleteStudent(id, this.getActor(req));

    res.status(200).json({
      success: true,
      message: 'Student account deleted successfully',
    });
  };
}
