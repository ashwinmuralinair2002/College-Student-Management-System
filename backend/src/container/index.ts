import { HealthController } from '../presentation/controllers/HealthController.js';

export interface AppContainer {
  healthController: HealthController;
}

export function createContainer(): AppContainer {
  const healthController = new HealthController();

  return {
    healthController,
  };
}
