import type {
  CreateStudentInput,
  PendingStudentView,
  StudentEntity,
} from '../../../../domain/entities/Student.js';
import { RegistrationStatus } from '../../../../domain/enums/UserEnums.js';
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
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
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
          where: { registrationStatus: RegistrationStatus.PENDING },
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

  public async findById(id: string, tx?: TransactionContext): Promise<StudentEntity | null> {
    const transaction = unwrapSequelizeTransaction(tx);
    const student = await StudentModel.findByPk(id, {
      ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
    });

    return student ? this.toEntity(student) : null;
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
}
