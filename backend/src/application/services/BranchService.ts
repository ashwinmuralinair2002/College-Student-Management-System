import type { AuditActor } from '../../domain/entities/AuditLog.js';
import type { BranchEntity, BranchWithStudentCount } from '../../domain/entities/Branch.js';
import { AuditAction, AuditTargetType } from '../../domain/enums/AuditEnums.js';
import { ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IBranchRepository } from '../../domain/repositories/IBranchRepository.js';
import type { AuditLogService } from './AuditLogService.js';

export class BranchService {
  constructor(
    private readonly branchRepository: IBranchRepository,
    private readonly auditLogService: AuditLogService,
  ) {}

  public async getAllBranches(): Promise<BranchWithStudentCount[]> {
    return this.branchRepository.findAllWithStudentCount();
  }

  public async getActiveBranches(): Promise<BranchEntity[]> {
    return this.branchRepository.findActive();
  }

  public async createBranch(name: string, actor: AuditActor): Promise<BranchEntity> {
    const trimmedName = name.trim();
    const existing = await this.branchRepository.findByNameInsensitive(trimmedName);
    if (existing) {
      throw new ConflictError('A branch with this name already exists');
    }

    const created = await this.branchRepository.create(trimmedName);

    await this.auditLogService.recordEvent({
      action: AuditAction.BRANCH_CREATED,
      performedBy: actor,
      target: {
        id: created.id,
        type: AuditTargetType.BRANCH,
        name: created.name,
      },
      description: `${created.name} branch created`,
      changes: {},
    });

    return created;
  }

  public async updateBranchName(
    id: string,
    name: string,
    actor: AuditActor,
  ): Promise<BranchEntity> {
    const existingBranch = await this.branchRepository.findById(id);
    if (!existingBranch) {
      throw new NotFoundError('Branch not found');
    }

    const trimmedName = name.trim();
    const duplicate = await this.branchRepository.findByNameInsensitive(trimmedName);
    if (duplicate && duplicate.id !== id) {
      throw new ConflictError('A branch with this name already exists');
    }

    const updated = await this.branchRepository.updateName(id, trimmedName);
    if (!updated) {
      throw new NotFoundError('Branch not found');
    }

    if (existingBranch.name !== updated.name) {
      await this.auditLogService.recordEvent({
        action: AuditAction.BRANCH_UPDATED,
        performedBy: actor,
        target: {
          id: updated.id,
          type: AuditTargetType.BRANCH,
          name: updated.name,
        },
        description: `${updated.name} branch updated`,
        changes: {
          name: {
            oldValue: existingBranch.name,
            newValue: updated.name,
          },
        },
      });
    }

    return updated;
  }

  public async updateBranchStatus(
    id: string,
    isActive: boolean,
    actor: AuditActor,
  ): Promise<BranchEntity> {
    const existingBranch = await this.branchRepository.findById(id);
    if (!existingBranch) {
      throw new NotFoundError('Branch not found');
    }

    const updated = await this.branchRepository.updateStatus(id, isActive);
    if (!updated) {
      throw new NotFoundError('Branch not found');
    }

    if (existingBranch.isActive !== updated.isActive) {
      await this.auditLogService.recordEvent({
        action: updated.isActive
          ? AuditAction.BRANCH_ACTIVATED
          : AuditAction.BRANCH_DEACTIVATED,
        performedBy: actor,
        target: {
          id: updated.id,
          type: AuditTargetType.BRANCH,
          name: updated.name,
        },
        description: `${updated.name} branch ${updated.isActive ? 'activated' : 'deactivated'}`,
        changes: {
          isActive: {
            oldValue: existingBranch.isActive,
            newValue: updated.isActive,
          },
        },
      });
    }

    return updated;
  }

  public async deleteBranch(id: string): Promise<void> {
    const existingBranch = await this.branchRepository.findById(id);
    if (!existingBranch) {
      throw new NotFoundError('Branch not found');
    }

    const hasStudents = await this.branchRepository.hasAssociatedStudents(id);
    if (hasStudents) {
      throw new ConflictError(
        'This branch cannot be deleted because student records depend on it. Deactivate the branch instead.',
      );
    }

    const deleted = await this.branchRepository.deleteById(id);
    if (!deleted) {
      throw new NotFoundError('Branch not found');
    }
  }
}
