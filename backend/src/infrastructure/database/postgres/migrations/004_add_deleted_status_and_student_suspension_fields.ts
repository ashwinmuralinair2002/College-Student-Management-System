import type { Sequelize, Transaction } from 'sequelize';
import type { PostgresMigration } from './MigrationRunner.js';

export const migration004AddDeletedStatusAndStudentSuspensionFields: PostgresMigration = {
  id: '004_add_deleted_status_and_student_suspension_fields',
  async up(sequelize: Sequelize, transaction: Transaction): Promise<void> {
    await sequelize.query(
      `
      ALTER TYPE enum_users_account_status ADD VALUE IF NOT EXISTS 'DELETED';
      `,
      { transaction },
    );

    await sequelize.query(
      `
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL DEFAULT NULL;
      `,
      { transaction },
    );

    await sequelize.query(
      `
      ALTER TABLE students
      ADD COLUMN IF NOT EXISTS suspension_reason TEXT NULL DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ NULL DEFAULT NULL;
      `,
      { transaction },
    );
  },
};
