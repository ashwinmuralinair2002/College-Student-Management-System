import { apiClient } from '../api/axios';
import type { AuthResponse, AuthUser, LoginCredentials } from '../types/auth.types';
import type { RegisterStudentPayload } from '../types/student.types';

export const authService = {
  async register(payload: RegisterStudentPayload): Promise<string> {
    const response = await apiClient.post<{ success: boolean; message: string }>(
      '/auth/register',
      payload,
    );
    return response.data.message;
  },

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data.data.user;
  },

  async refresh(): Promise<AuthUser> {
    const response = await apiClient.post<AuthResponse>('/auth/refresh');
    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<AuthUser> {
    const response = await apiClient.get<AuthResponse>('/auth/me');
    return response.data.data.user;
  },
};
