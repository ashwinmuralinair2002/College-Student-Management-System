import type { Request, Response } from 'express';
import { isMongoConnected } from '../../infrastructure/database/mongodb/mongoose.js';
import { isPostgresConnected } from '../../infrastructure/database/postgres/sequelize.js';

export class HealthController {
  public check = async (_req: Request, res: Response): Promise<void> => {
    const postgresConnected = await isPostgresConnected();
    const mongoConnected = isMongoConnected();
    const healthy = postgresConnected && mongoConnected;

    res.status(healthy ? 200 : 503).json({
      success: healthy,
      status: healthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      databases: {
        postgres: postgresConnected ? 'connected' : 'disconnected',
        mongodb: mongoConnected ? 'connected' : 'disconnected',
      },
    });
  };
}
