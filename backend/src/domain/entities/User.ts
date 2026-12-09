import type { AccountStatus, RegistrationStatus, Role } from '../enums/UserEnums.js';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  accountStatus: AccountStatus;
  registrationStatus: RegistrationStatus | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeUser {
  id: string;
  email: string;
  role: Role;
  accountStatus: AccountStatus;
  registrationStatus: RegistrationStatus | null;
}

export function toSafeUser(user: UserEntity): SafeUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    registrationStatus: user.registrationStatus,
  };
}
