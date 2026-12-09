import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../sequelize.js';

export class StudentModel extends Model<
  InferAttributes<StudentModel>,
  InferCreationAttributes<StudentModel>
> {
  declare id: CreationOptional<string>;
  declare userId: string;
  declare branchId: string;
  declare fullName: string;
  declare phone: string;
  declare rollNumber: CreationOptional<number | null>;
  declare suspensionReason: CreationOptional<string | null>;
  declare suspendedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

StudentModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    branchId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'branch_id',
      references: {
        model: 'branches',
        key: 'id',
      },
      onDelete: 'RESTRICT',
    },
    fullName: {
      type: DataTypes.STRING(120),
      allowNull: false,
      field: 'full_name',
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    rollNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'roll_number',
    },
    suspensionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
      field: 'suspension_reason',
    },
    suspendedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
      field: 'suspended_at',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'students',
    timestamps: true,
    underscored: true,
  },
);
