import { BranchModel } from './BranchModel.js';
import { RefreshTokenModel } from './RefreshTokenModel.js';
import { StudentModel } from './StudentModel.js';
import { UserModel } from './UserModel.js';

export function registerPostgresModels(): void {
  UserModel.hasMany(RefreshTokenModel, {
    foreignKey: 'userId',
    as: 'refreshTokens',
  });
  RefreshTokenModel.belongsTo(UserModel, {
    foreignKey: 'userId',
    as: 'user',
  });

  UserModel.hasOne(StudentModel, {
    foreignKey: 'userId',
    as: 'student',
  });
  StudentModel.belongsTo(UserModel, {
    foreignKey: 'userId',
    as: 'user',
  });

  BranchModel.hasMany(StudentModel, {
    foreignKey: 'branchId',
    as: 'students',
  });
  StudentModel.belongsTo(BranchModel, {
    foreignKey: 'branchId',
    as: 'branch',
  });
}

export { BranchModel, RefreshTokenModel, StudentModel, UserModel };
