import { fn, col, where, QueryTypes } from 'sequelize';
import type { BranchEntity, BranchWithStudentCount } from '../../../../domain/entities/Branch.js';
import type {
  AllocatedRollNumber,
  IBranchRepository,
} from '../../../../domain/repositories/IBranchRepository.js';
import type { TransactionContext } from '../../../../domain/repositories/ITransactionManager.js';
import { BranchModel } from '../models/BranchModel.js';
import { sequelize } from '../sequelize.js';
import { unwrapSequelizeTransaction } from './SequelizeTransactionManager.js';

export class SequelizeBranchRepository implements IBranchRepository {
  private toEntity(model: BranchModel): BranchEntity {
    return {
      id: model.id,
      name: model.name,
      isActive: model.isActive,
      nextRollNumber: model.nextRollNumber,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }

  public async findAll(tx?: TransactionContext): Promise<BranchEntity[]> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branches = await BranchModel.findAll({
      order: [['name', 'ASC']],
      ...(transaction ? { transaction } : {}),
    });

    return branches.map((b) => this.toEntity(b));
  }

  public async findAllWithStudentCount(
    tx?: TransactionContext,
  ): Promise<BranchWithStudentCount[]> {
    const transaction = unwrapSequelizeTransaction(tx);

    const rows = await sequelize.query<{
      id: string;
      name: string;
      is_active: boolean;
      next_roll_number: number;
      created_at: Date;
      updated_at: Date;
      student_count: string;
    }>(
      `
      SELECT
        b.id,
        b.name,
        b.is_active,
        b.next_roll_number,
        b.created_at,
        b.updated_at,
        COUNT(u.id)::text AS student_count
      FROM branches b
      LEFT JOIN students s ON s.branch_id = b.id
      LEFT JOIN users u ON u.id = s.user_id
        AND u.registration_status = 'APPROVED'
        AND u.account_status IN ('ACTIVE', 'SUSPENDED')
      GROUP BY b.id
      ORDER BY b.name ASC;
      `,
      {
        type: QueryTypes.SELECT,
        ...(transaction ? { transaction } : {}),
      },
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      isActive: row.is_active,
      nextRollNumber: row.next_roll_number,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      studentCount: Number(row.student_count),
    }));
  }

  public async findActive(tx?: TransactionContext): Promise<BranchEntity[]> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branches = await BranchModel.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']],
      ...(transaction ? { transaction } : {}),
    });

    return branches.map((b) => this.toEntity(b));
  }

  public async findById(id: string, tx?: TransactionContext): Promise<BranchEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branch = await BranchModel.findByPk(id, {
      ...(transaction ? { transaction } : {}),
    });

    return branch ? this.toEntity(branch) : null;
  }

  public async findByNameInsensitive(
    name: string,
    tx?: TransactionContext,
  ): Promise<BranchEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const normalized = name.trim().toLowerCase();

    const branch = await BranchModel.findOne({
      where: where(fn('LOWER', col('name')), normalized),
      ...(transaction ? { transaction } : {}),
    });

    return branch ? this.toEntity(branch) : null;
  }

  public async create(name: string, tx?: TransactionContext): Promise<BranchEntity> {
    const transaction = unwrapSequelizeTransaction(tx);
    const created = await BranchModel.create(
      { name: name.trim() },
      transaction ? { transaction } : undefined,
    );

    return this.toEntity(created);
  }

  public async updateName(
    id: string,
    name: string,
    tx?: TransactionContext,
  ): Promise<BranchEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branch = await BranchModel.findByPk(id, {
      ...(transaction ? { transaction } : {}),
    });

    if (!branch) {
      return null;
    }

    branch.name = name.trim();
    await branch.save(transaction ? { transaction } : undefined);

    return this.toEntity(branch);
  }

  public async updateStatus(
    id: string,
    isActive: boolean,
    tx?: TransactionContext,
  ): Promise<BranchEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branch = await BranchModel.findByPk(id, {
      ...(transaction ? { transaction } : {}),
    });

    if (!branch) {
      return null;
    }

    branch.isActive = isActive;
    await branch.save(transaction ? { transaction } : undefined);

    return this.toEntity(branch);
  }

  public async allocateNextRollNumber(
    branchId: string,
    tx: TransactionContext,
  ): Promise<AllocatedRollNumber | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const branch = await BranchModel.findByPk(branchId, {
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    if (!branch) {
      return null;
    }

    const rollNumber = branch.nextRollNumber;
    branch.nextRollNumber = rollNumber + 1;
    await branch.save(transaction ? { transaction } : undefined);

    return {
      branch: this.toEntity(branch),
      rollNumber,
    };
  }

  public async hasAssociatedStudents(
    branchId: string,
    tx?: TransactionContext,
  ): Promise<boolean> {
    const transaction = unwrapSequelizeTransaction(tx);

    const tableCheck = await sequelize.query<{ students_table: string | null }>(
      "SELECT to_regclass('public.students') AS students_table",
      {
        type: QueryTypes.SELECT,
        ...(transaction ? { transaction } : {}),
      },
    );

    if (!tableCheck[0]?.students_table) {
      return false;
    }

    const result = await sequelize.query<{ has_students: boolean }>(
      'SELECT EXISTS(SELECT 1 FROM students WHERE branch_id = :branchId) AS has_students',
      {
        replacements: { branchId },
        type: QueryTypes.SELECT,
        ...(transaction ? { transaction } : {}),
      },
    );

    return Boolean(result[0]?.has_students);
  }

  public async deleteById(id: string, tx?: TransactionContext): Promise<boolean> {
    const transaction = unwrapSequelizeTransaction(tx);
    const deletedCount = await BranchModel.destroy({
      where: { id },
      ...(transaction ? { transaction } : {}),
    });

    return deletedCount > 0;
  }
}
