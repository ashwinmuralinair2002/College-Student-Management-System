import { createApp } from './app.js';
import { createContainer } from './container/index.js';
import { env } from './infrastructure/config/env.js';
import { connectMongoDB } from './infrastructure/database/mongodb/mongoose.js';
import { runPostgresMigrations } from './infrastructure/database/postgres/migrations/MigrationRunner.js';
import { postgresMigrations } from './infrastructure/database/postgres/migrations/index.js';
import { registerPostgresModels } from './infrastructure/database/postgres/models/index.js';
import { seedInitialAdmin } from './infrastructure/database/postgres/seeders/adminSeeder.js';
import {
  connectPostgres,
  initializePostgresSchema,
  sequelize,
} from './infrastructure/database/postgres/sequelize.js';

async function bootstrap(): Promise<void> {
  try {
    await connectPostgres();
    await connectMongoDB();
    registerPostgresModels();
    await initializePostgresSchema();
    await runPostgresMigrations(sequelize, postgresMigrations);
    await seedInitialAdmin();

    const container = createContainer();
    const app = createApp(container);

    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

void bootstrap();
