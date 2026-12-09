import type { BranchEntity, BranchWithStudentCount } from '../../domain/entities/Branch.js';
import { ConflictError, NotFoundError } from '../../domain/errors/AppError.js';
import type { IBranchRepository } from '../../domain/repositories/IBranchRepository.js';

export class BranchService {
  constructor(private readonly branchRepository: IBranchRepository) {}

  public async getAllBranches(): Promise<BranchWithStudentCount[]> {
    return this.branchRepository.findAllWithStudentCount();
  }

  public async getActiveBranches(): Promise<BranchEntity[]> {
    return this.branchRepository.findActive();
  }

  public async createBranch(name: string): Promise<BranchEntity> {
    const trimmedName = name.trim();
    const existing = await this.branchRepository.findByNameInsensitive(trimmedName);
    if (existing) {
      throw new ConflictError('A branch with this name already exists');
    }

    return this.branchRepository.create(trimmedName);
  }

  public async updateBranchName(id: string, name: string): Promise<BranchEntity> {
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

    return updated;
  }

  public async updateBranchStatus(id: string, isActive: boolean): Promise<BranchEntity> {
    const updated = await this.branchRepository.updateStatus(id, isActive);
    if (!updated) {
      throw new NotFoundError('Branch not found');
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
