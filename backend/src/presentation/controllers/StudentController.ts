import type { Request, Response } from 'express';
import type { StudentApprovalService } from '../../application/services/StudentApprovalService.js';
import type { StudentIdParam } from '../validators/student.validator.js';

export class StudentController {
  constructor(private readonly studentApprovalService: StudentApprovalService) {}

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
    const result = await this.studentApprovalService.approveRegistration(id);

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
    const result = await this.studentApprovalService.rejectRegistration(id);

    res.status(200).json({
      success: true,
      message: 'Student registration rejected',
      data: {
        student: result,
      },
    });
  };
}
