import { apiClient } from '../api/axios';
import type {
  ApproveStudentResponse,
  PaginatedStudentsData,
  PendingStudent,
  PendingStudentsResponse,
  StudentDetail,
  StudentDetailResponse,
  StudentDirectoryQuery,
  StudentDirectoryResponse,
  UpdateStudentProfilePayload,
} from '../types/student.types';

export const studentService = {
  async getPending(): Promise<PendingStudent[]> {
    const response = await apiClient.get<PendingStudentsResponse>('/students/pending');
    return response.data.data.students;
  },

  async approve(id: string): Promise<ApproveStudentResponse['data']['student']> {
    const response = await apiClient.patch<ApproveStudentResponse>(`/students/${id}/approve`);
    return response.data.data.student;
  },

  async reject(id: string): Promise<void> {
    await apiClient.patch(`/students/${id}/reject`);
  },

  async getDirectory(query: StudentDirectoryQuery): Promise<PaginatedStudentsData> {
    const response = await apiClient.get<StudentDirectoryResponse>('/students', {
      params: {
        page: query.page,
        limit: query.limit,
        ...(query.search ? { search: query.search } : {}),
        ...(query.branchId ? { branchId: query.branchId } : {}),
        ...(query.accountStatus ? { accountStatus: query.accountStatus } : {}),
      },
    });
    return response.data.data;
  },

  async getById(id: string): Promise<StudentDetail> {
    const response = await apiClient.get<StudentDetailResponse>(`/students/${id}`);
    return response.data.data.student;
  },

  async updateByAdmin(id: string, payload: UpdateStudentProfilePayload): Promise<StudentDetail> {
    const response = await apiClient.patch<StudentDetailResponse>(`/students/${id}`, payload);
    return response.data.data.student;
  },

  async suspend(id: string, reason: string): Promise<StudentDetail> {
    const response = await apiClient.patch<StudentDetailResponse>(`/students/${id}/suspend`, {
      reason,
    });
    return response.data.data.student;
  },

  async reactivate(id: string): Promise<StudentDetail> {
    const response = await apiClient.patch<StudentDetailResponse>(`/students/${id}/reactivate`);
    return response.data.data.student;
  },

  async delete(id: string, confirmation: 'DELETE'): Promise<void> {
    await apiClient.delete(`/students/${id}`, {
      data: { confirmation },
    });
  },

  async getMe(): Promise<StudentDetail> {
    const response = await apiClient.get<StudentDetailResponse>('/students/me');
    return response.data.data.student;
  },

  async updateMe(payload: UpdateStudentProfilePayload): Promise<StudentDetail> {
    const response = await apiClient.patch<StudentDetailResponse>('/students/me', payload);
    return response.data.data.student;
  },
};
