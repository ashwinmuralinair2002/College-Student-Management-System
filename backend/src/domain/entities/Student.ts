import type { AccountStatus, RegistrationStatus } from '../enums/UserEnums.js';

export interface StudentEntity {
  id: string;
  userId: string;
  branchId: string;
  fullName: string;
  phone: string;
  rollNumber: number | null;
  suspensionReason: string | null;
  suspendedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStudentInput {
  userId: string;
  branchId: string;
  fullName: string;
  phone: string;
}

export interface PendingStudentView {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  branchId: string;
  branchName: string;
  registrationStatus: RegistrationStatus;
  createdAt: Date;
}

export interface StudentDetailView {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  branchId: string;
  branchName: string;
  rollNumber: number | null;
  accountStatus: AccountStatus;
  registrationStatus: RegistrationStatus;
  suspensionReason: string | null;
  suspendedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentDirectoryQuery {
  search?: string;
  branchId?: string;
  accountStatus?: AccountStatus.ACTIVE | AccountStatus.SUSPENDED;
  page: number;
  limit: number;
}

export interface PaginatedStudentsResult {
  students: StudentDetailView[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
