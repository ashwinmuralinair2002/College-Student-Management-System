import { QueryTypes, type Sequelize, type Transaction } from 'sequelize';
import type { PostgresMigration } from './MigrationRunner.js';

export const migration005AddUniquePhoneConstraint: PostgresMigration = {
  id: '005_add_unique_phone_constraint',
  async up(sequelize: Sequelize, transaction: Transaction): Promise<void> {
    const duplicates = await sequelize.query<{ phone: string; count: string }>(
      `
      SELECT phone, COUNT(*)::text AS count
      FROM students
      GROUP BY phone
      HAVING COUNT(*) > 1;
      `,
      {
        type: QueryTypes.SELECT,
        transaction,
      },
    );

    if (duplicates.length > 0) {
      const phones = duplicates.map((d) => `${d.phone} (${d.count})`).join(', ');
      throw new Error(
        `Cannot add unique phone constraint: duplicate phone numbers exist (${phones}). Resolve duplicates manually before retrying.`,
      );
    }

    await sequelize.query(
      `
      CREATE UNIQUE INDEX IF NOT EXISTS students_phone_unique_idx
      ON students (phone);
      `,
      { transaction },
    );
  },
};
