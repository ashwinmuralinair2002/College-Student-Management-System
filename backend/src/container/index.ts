import type { RequestHandler } from 'express';
import { AuthService } from '../application/services/AuthService.js';
import { BranchService } from '../application/services/BranchService.js';
import { StudentApprovalService } from '../application/services/StudentApprovalService.js';
import { StudentManagementService } from '../application/services/StudentManagementService.js';
import { StudentRegistrationService } from '../application/services/StudentRegistrationService.js';
import { SequelizeBranchRepository } from '../infrastructure/database/postgres/repositories/SequelizeBranchRepository.js';
import { SequelizeRefreshTokenRepository } from '../infrastructure/database/postgres/repositories/SequelizeRefreshTokenRepository.js';
import { SequelizeStudentRepository } from '../infrastructure/database/postgres/repositories/SequelizeStudentRepository.js';
import { SequelizeTransactionManager } from '../infrastructure/database/postgres/repositories/SequelizeTransactionManager.js';
import { SequelizeUserRepository } from '../infrastructure/database/postgres/repositories/SequelizeUserRepository.js';
import { PasswordService } from '../infrastructure/security/PasswordService.js';
import { TokenService } from '../infrastructure/security/TokenService.js';
import { AuthController } from '../presentation/controllers/AuthController.js';
import { BranchController } from '../presentation/controllers/BranchController.js';
import { HealthController } from '../presentation/controllers/HealthController.js';
import { StudentController } from '../presentation/controllers/StudentController.js';
import { createAuthenticateMiddleware } from '../presentation/middleware/authenticate.js';

export interface AppContainer {
  healthController: HealthController;
  authController: AuthController;
  branchController: BranchController;
  studentController: StudentController;
  authenticate: RequestHandler;
}

export function createContainer(): AppContainer {
  const userRepository = new SequelizeUserRepository();
  const refreshTokenRepository = new SequelizeRefreshTokenRepository();
  const branchRepository = new SequelizeBranchRepository();
  const studentRepository = new SequelizeStudentRepository();
  const transactionManager = new SequelizeTransactionManager();
  const passwordService = new PasswordService();
  const tokenService = new TokenService();

  const authService = new AuthService(
    userRepository,
    studentRepository,
    refreshTokenRepository,
    transactionManager,
    passwordService,
    tokenService,
  );
  const branchService = new BranchService(branchRepository);
  const studentRegistrationService = new StudentRegistrationService(
    userRepository,
    studentRepository,
    branchRepository,
    transactionManager,
    passwordService,
  );
  const studentApprovalService = new StudentApprovalService(
    studentRepository,
    userRepository,
    branchRepository,
    transactionManager,
  );
  const studentManagementService = new StudentManagementService(
    studentRepository,
    userRepository,
    refreshTokenRepository,
    transactionManager,
  );

  const healthController = new HealthController();
  const authController = new AuthController(authService, studentRegistrationService);
  const branchController = new BranchController(branchService);
  const studentController = new StudentController(
    studentApprovalService,
    studentManagementService,
  );
  const authenticate = createAuthenticateMiddleware(
    tokenService,
    userRepository,
    studentRepository,
  );

  return {
    healthController,
    authController,
    branchController,
    studentController,
    authenticate,
  };
}
