import type { Sequelize, Transaction } from 'sequelize';
import type { PostgresMigration } from './MigrationRunner.js';

export const migration002CreateBranchesTable: PostgresMigration = {
  id: '002_create_branches_table',
  async up(sequelize: Sequelize, transaction: Transaction): Promise<void> {
    await sequelize.query(
      `
      CREATE TABLE IF NOT EXISTS branches (
        id UUID PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE UNIQUE INDEX IF NOT EXISTS branches_name_lower_unique_idx
      ON branches (LOWER(name));
      `,
      { transaction },
    );
  },
};
