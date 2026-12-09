import { apiClient } from '../api/axios';
import type {
  ApproveStudentResponse,
  PendingStudent,
  PendingStudentsResponse,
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
};
