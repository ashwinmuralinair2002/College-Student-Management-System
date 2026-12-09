import type { Sequelize, Transaction } from 'sequelize';
import type { PostgresMigration } from './MigrationRunner.js';

export const migration001AddRegistrationStatusAndRefreshTokens: PostgresMigration = {
  id: '001_add_registration_status_and_refresh_tokens',
  async up(sequelize: Sequelize, transaction: Transaction): Promise<void> {
    await sequelize.query(
      `
      DO $$
      BEGIN
        CREATE TYPE enum_users_registration_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END
      $$;
      `,
      { transaction },
    );

    await sequelize.query(
      `
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS registration_status enum_users_registration_status NULL DEFAULT NULL;
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        revoked_at TIMESTAMPTZ NULL DEFAULT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      `,
      { transaction },
    );

    await sequelize.query(
      `
      CREATE INDEX IF NOT EXISTS refresh_tokens_user_id_idx ON refresh_tokens (user_id);
      `,
      { transaction },
    );
  },
};
