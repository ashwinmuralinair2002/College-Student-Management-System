import bcrypt from 'bcrypt';
import { AccountStatus, Role } from '../../../../domain/enums/UserEnums.js';
import { env } from '../../../config/env.js';
import { UserModel } from '../models/UserModel.js';

const BCRYPT_SALT_ROUNDS = 12;

export async function seedInitialAdmin(): Promise<void> {
  const email = env.INITIAL_ADMIN_EMAIL.trim().toLowerCase();

  const existingAdmin = await UserModel.findOne({
    where: { email },
  });

  if (existingAdmin) {
    console.log('Initial admin already exists; skipping seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(env.INITIAL_ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS);

  await UserModel.create({
    email,
    passwordHash,
    role: Role.ADMIN,
    accountStatus: AccountStatus.ACTIVE,
  });

  console.log('Initial admin seeded successfully.');
}
