import { UserModel } from './UserModel.js';

export function registerPostgresModels(): void {
  // Importing models above ensures Sequelize registers their definitions.
  void UserModel;
}

export { UserModel };
