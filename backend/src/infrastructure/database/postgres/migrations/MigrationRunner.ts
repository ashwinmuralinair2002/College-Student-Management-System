import type { Sequelize, Transaction } from 'sequelize';

export interface PostgresMigration {
  id: string;
  up(sequelize: Sequelize, transaction: Transaction): Promise<void>;
}

export async function runPostgresMigrations(
  sequelize: Sequelize,
  migrations: PostgresMigration[],
): Promise<void> {
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const [appliedRows] = await sequelize.query(
    'SELECT id FROM schema_migrations;',
  );
  const appliedIds = new Set(
    (appliedRows as Array<{ id: string }>).map((row) => row.id),
  );

  for (const migration of migrations) {
    if (appliedIds.has(migration.id)) {
      continue;
    }

    await sequelize.transaction(async (transaction) => {
      await migration.up(sequelize, transaction);
      await sequelize.query(
        'INSERT INTO schema_migrations (id) VALUES (:id);',
        {
          replacements: { id: migration.id },
          transaction,
        },
      );
    });

    console.log(`Applied PostgreSQL migration: ${migration.id}`);
  }
}
