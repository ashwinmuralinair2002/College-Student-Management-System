import type { AccountStatus, RegistrationStatus } from './auth.types';

export interface RegisterStudentPayload {
  fullName: string;
  phone: string;
  email: string;
  branchId: string;
  password: string;
  confirmPassword: string;
}

export interface PendingStudent {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  branchId: string;
  branchName: string;
  registrationStatus: RegistrationStatus;
  createdAt: string;
}

export interface PendingStudentsResponse {
  success: boolean;
  data: {
    students: PendingStudent[];
  };
}

export interface ApproveStudentResponse {
  success: boolean;
  message: string;
  data: {
    student: {
      studentId: string;
      fullName: string;
      branchName: string;
      rollNumber: number;
      registrationStatus: RegistrationStatus;
    };
  };
}

export interface StudentDetail {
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
  suspendedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudentDirectoryQuery {
  search?: string;
  branchId?: string;
  accountStatus?: 'ACTIVE' | 'SUSPENDED';
  page: number;
  limit: number;
}

export interface PaginatedStudentsData {
  students: StudentDetail[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StudentDirectoryResponse {
  success: boolean;
  data: PaginatedStudentsData;
}

export interface StudentDetailResponse {
  success: boolean;
  message?: string;
  data: {
    student: StudentDetail;
  };
}

export interface UpdateStudentProfilePayload {
  fullName: string;
  email: string;
  phone: string;
}
