import type { RegistrationStatus } from '../enums/UserEnums.js';

export interface StudentEntity {
  id: string;
  userId: string;
  branchId: string;
  fullName: string;
  phone: string;
  rollNumber: number | null;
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
