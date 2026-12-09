import type { Request, Response } from 'express';
import type { BranchService } from '../../application/services/BranchService.js';
import type {
  BranchIdParam,
  CreateBranchInput,
  UpdateBranchInput,
  UpdateBranchStatusInput,
} from '../validators/branch.validator.js';

export class BranchController {
  constructor(private readonly branchService: BranchService) {}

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
    const branch = await this.branchService.createBranch(name);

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
    const branch = await this.branchService.updateBranchName(id, name);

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
    const branch = await this.branchService.updateBranchStatus(id, isActive);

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
