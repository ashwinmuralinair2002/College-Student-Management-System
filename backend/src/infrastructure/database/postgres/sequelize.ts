import { Sequelize } from 'sequelize';
import { env } from '../../config/env.js';

export const sequelize = new Sequelize(
  env.POSTGRES_DATABASE,
  env.POSTGRES_USER,
  env.POSTGRES_PASSWORD,
  {
    host: env.POSTGRES_HOST,
    port: env.POSTGRES_PORT,
    dialect: 'postgres',
    logging: false,
  },
);

export async function connectPostgres(): Promise<void> {
  await sequelize.authenticate();
  console.log('PostgreSQL connection established.');
}

export async function initializePostgresSchema(): Promise<void> {
  await sequelize.sync({ alter: false });
  console.log('PostgreSQL schema initialized.');
}

export async function isPostgresConnected(): Promise<boolean> {
  try {
    await sequelize.authenticate();
    return true;
  } catch {
    return false;
  }
}
