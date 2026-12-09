import { Op, Sequelize, type WhereOptions } from 'sequelize';
import type {
  CreateStudentInput,
  PaginatedStudentsResult,
  PendingStudentView,
  StudentDetailView,
  StudentDirectoryQuery,
  StudentEntity,
} from '../../../../domain/entities/Student.js';
import { AccountStatus, RegistrationStatus } from '../../../../domain/enums/UserEnums.js';
import type { IStudentRepository } from '../../../../domain/repositories/IStudentRepository.js';
import type { TransactionContext } from '../../../../domain/repositories/ITransactionManager.js';
import { BranchModel } from '../models/BranchModel.js';
import { StudentModel } from '../models/StudentModel.js';
import { UserModel } from '../models/UserModel.js';
import { unwrapSequelizeTransaction } from './SequelizeTransactionManager.js';

interface StudentWithRelations extends StudentModel {
  user?: UserModel;
  branch?: BranchModel;
}

export class SequelizeStudentRepository implements IStudentRepository {
  private toEntity(model: StudentModel): StudentEntity {
    return {
      id: model.id,
      userId: model.userId,
      branchId: model.branchId,
      fullName: model.fullName,
      phone: model.phone,
      rollNumber: model.rollNumber,
      suspensionReason: model.suspensionReason,
      suspendedAt: model.suspendedAt,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }

  private toDetailView(row: StudentWithRelations): StudentDetailView {
    return {
      id: row.id,
      userId: row.userId,
      fullName: row.fullName,
      email: row.user?.email ?? '',
      phone: row.phone,
      branchId: row.branchId,
      branchName: row.branch?.name ?? '',
      rollNumber: row.rollNumber,
      accountStatus: row.user?.accountStatus ?? AccountStatus.ACTIVE,
      registrationStatus: row.user?.registrationStatus ?? RegistrationStatus.APPROVED,
      suspensionReason: row.suspensionReason,
      suspendedAt: row.suspendedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  public async create(
    input: CreateStudentInput,
    tx?: TransactionContext,
  ): Promise<StudentEntity> {
    const transaction = unwrapSequelizeTransaction(tx);
    const created = await StudentModel.create(
      {
        userId: input.userId,
        branchId: input.branchId,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        rollNumber: null,
      },
      transaction ? { transaction } : undefined,
    );

    return this.toEntity(created);
  }

  public async findPending(tx?: TransactionContext): Promise<PendingStudentView[]> {
    const transaction = unwrapSequelizeTransaction(tx);
    const rows = (await StudentModel.findAll({
      include: [
        {
          model: UserModel,
          as: 'user',
          required: true,
          where: {
            registrationStatus: RegistrationStatus.PENDING,
            accountStatus: { [Op.ne]: AccountStatus.DELETED },
          },
          attributes: ['email', 'registrationStatus'],
        },
        {
          model: BranchModel,
          as: 'branch',
          required: true,
          attributes: ['id', 'name'],
        },
      ],
      order: [['createdAt', 'ASC']],
      ...(transaction ? { transaction } : {}),
    })) as StudentWithRelations[];

    return rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      fullName: row.fullName,
      email: row.user?.email ?? '',
      phone: row.phone,
      branchId: row.branchId,
      branchName: row.branch?.name ?? '',
      registrationStatus: row.user?.registrationStatus ?? RegistrationStatus.PENDING,
      createdAt: row.createdAt,
    }));
  }

  public async findDirectory(
    query: StudentDirectoryQuery,
    tx?: TransactionContext,
  ): Promise<PaginatedStudentsResult> {
    const transaction = unwrapSequelizeTransaction(tx);
    const studentWhere: WhereOptions = {};
    const userWhere: WhereOptions = {
      registrationStatus: RegistrationStatus.APPROVED,
      accountStatus: query.accountStatus
        ? query.accountStatus
        : { [Op.ne]: AccountStatus.DELETED },
    };

    if (query.branchId) {
      studentWhere['branchId'] = query.branchId;
    }

    if (query.search) {
      const pattern = `%${query.search.trim()}%`;
      Object.assign(studentWhere, {
        [Op.or]: [
          { fullName: { [Op.iLike]: pattern } },
          { '$user.email$': { [Op.iLike]: pattern } },
          Sequelize.where(Sequelize.cast(Sequelize.col('StudentModel.roll_number'), 'TEXT'), {
            [Op.iLike]: pattern,
          }),
        ],
      });
    }

    const offset = (query.page - 1) * query.limit;

    const { rows, count } = await StudentModel.findAndCountAll({
      where: studentWhere,
      include: [
        {
          model: UserModel,
          as: 'user',
          required: true,
          where: userWhere,
          attributes: ['email', 'accountStatus', 'registrationStatus'],
        },
        {
          model: BranchModel,
          as: 'branch',
          required: true,
          attributes: ['id', 'name'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: query.limit,
      offset,
      subQuery: false,
      ...(transaction ? { transaction } : {}),
    });

    const typedRows = rows as StudentWithRelations[];

    return {
      students: typedRows.map((row) => this.toDetailView(row)),
      total: count,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(count / query.limit)),
    };
  }

  public async findById(id: string, tx?: TransactionContext): Promise<StudentEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const student = await StudentModel.findByPk(id, {
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    return student ? this.toEntity(student) : null;
  }

  public async findByUserId(
    userId: string,
    tx?: TransactionContext,
  ): Promise<StudentEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const student = await StudentModel.findOne({
      where: { userId },
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    return student ? this.toEntity(student) : null;
  }

  public async findByPhone(
    phone: string,
    tx?: TransactionContext,
  ): Promise<StudentEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const student = await StudentModel.findOne({
      where: { phone: phone.trim() },
      ...(transaction ? { transaction } : {}),
    });

    return student ? this.toEntity(student) : null;
  }

  public async findDetailById(
    id: string,
    tx?: TransactionContext,
  ): Promise<StudentDetailView | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const row = (await StudentModel.findByPk(id, {
      include: [
        {
          model: UserModel,
          as: 'user',
          required: true,
          where: {
            registrationStatus: RegistrationStatus.APPROVED,
            accountStatus: { [Op.ne]: AccountStatus.DELETED },
          },
          attributes: ['email', 'accountStatus', 'registrationStatus'],
        },
        {
          model: BranchModel,
          as: 'branch',
          required: true,
          attributes: ['id', 'name'],
        },
      ],
      ...(transaction ? { transaction } : {}),
    })) as StudentWithRelations | null;

    return row ? this.toDetailView(row) : null;
  }

  public async findDetailByUserId(
    userId: string,
    tx?: TransactionContext,
  ): Promise<StudentDetailView | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const row = (await StudentModel.findOne({
      where: { userId },
      include: [
        {
          model: UserModel,
          as: 'user',
          required: true,
          where: {
            registrationStatus: RegistrationStatus.APPROVED,
            accountStatus: { [Op.ne]: AccountStatus.DELETED },
          },
          attributes: ['email', 'accountStatus', 'registrationStatus'],
        },
        {
          model: BranchModel,
          as: 'branch',
          required: true,
          attributes: ['id', 'name'],
        },
      ],
      ...(transaction ? { transaction } : {}),
    })) as StudentWithRelations | null;

    return row ? this.toDetailView(row) : null;
  }

  public async assignRollNumber(
    id: string,
    rollNumber: number,
    tx?: TransactionContext,
  ): Promise<StudentEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const student = await StudentModel.findByPk(id, {
      ...(transaction ? { transaction } : {}),
    });

    if (!student) {
      return null;
    }

    student.rollNumber = rollNumber;
    await student.save(transaction ? { transaction } : undefined);

    return this.toEntity(student);
  }

  public async updateProfile(
    id: string,
    input: { fullName: string; phone: string },
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await StudentModel.update(
      {
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
      },
      {
        where: { id },
        ...(transaction ? { transaction } : {}),
      },
    );
  }

  public async updateSuspension(
    id: string,
    reason: string | null,
    suspendedAt: Date | null,
    tx?: TransactionContext,
  ): Promise<void> {
    const transaction = unwrapSequelizeTransaction(tx);
    await StudentModel.update(
      {
        suspensionReason: reason,
        suspendedAt,
      },
      {
        where: { id },
        ...(transaction ? { transaction } : {}),
      },
    );
  }
}
