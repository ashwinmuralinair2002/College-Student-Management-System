import type { Request, Response } from 'express';
import type { BranchService } from '../../application/services/BranchService.js';
import type { AuditActor } from '../../domain/entities/AuditLog.js';
import { UnauthorizedError } from '../../domain/errors/AppError.js';
import type {
  BranchIdParam,
  CreateBranchInput,
  UpdateBranchInput,
  UpdateBranchStatusInput,
} from '../validators/branch.validator.js';

export class BranchController {
  constructor(private readonly branchService: BranchService) {}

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

  public getAll = async (_req: Request, res: Response): Promise<void> => {
    const branches = await this.branchService.getAllBranches();
    res.status(200).json({
      success: true,
      data: {
        branches,
      },
    });
  };

  public getActive = async (_req: Request, res: Response): Promise<void> => {
    const branches = await this.branchService.getActiveBranches();
    res.status(200).json({
      success: true,
      data: {
        branches,
      },
    });
  };

  public create = async (req: Request, res: Response): Promise<void> => {
    const { name } = req.body as CreateBranchInput;
    const branch = await this.branchService.createBranch(name, this.getActor(req));

    res.status(201).json({
      success: true,
      data: {
        branch,
      },
    });
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as BranchIdParam;
    const { name } = req.body as UpdateBranchInput;
    const branch = await this.branchService.updateBranchName(id, name, this.getActor(req));

    res.status(200).json({
      success: true,
      data: {
        branch,
      },
    });
  };

  public updateStatus = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as BranchIdParam;
    const { isActive } = req.body as UpdateBranchStatusInput;
    const branch = await this.branchService.updateBranchStatus(id, isActive, this.getActor(req));

    res.status(200).json({
      success: true,
      data: {
        branch,
      },
    });
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as BranchIdParam;
    await this.branchService.deleteBranch(id);

    res.status(200).json({
      success: true,
      message: 'Branch deleted successfully',
    });
  };
}
