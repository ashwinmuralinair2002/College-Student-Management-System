import type { RegistrationStatus } from './auth.types';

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
