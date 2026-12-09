export type Role = 'ADMIN' | 'STUDENT';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  accountStatus: AccountStatus;
  registrationStatus: RegistrationStatus | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: AuthUser;
  };
}
