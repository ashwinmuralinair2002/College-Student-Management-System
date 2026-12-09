import type { Sequelize, Transaction } from 'sequelize';
import type { PostgresMigration } from './MigrationRunner.js';

export const migration003AddStudentsAndBranchRollCounter: PostgresMigration = {
  id: '003_add_students_and_branch_roll_counter',
  async up(sequelize: Sequelize, transaction: Transaction): Promise<void> {
    await sequelize.query(
      `
      ALTER TABLE branches
      ADD COLUMN IF NOT EXISTS next_roll_number INTEGER NOT NULL DEFAULT 1;
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE TABLE IF NOT EXISTS students (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
        full_name VARCHAR(120) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        roll_number INTEGER NULL DEFAULT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE INDEX IF NOT EXISTS students_branch_id_idx ON students (branch_id);
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE UNIQUE INDEX IF NOT EXISTS students_branch_roll_unique_idx
      ON students (branch_id, roll_number)
      WHERE roll_number IS NOT NULL;
      `,
      { transaction },
    );
  },
};
