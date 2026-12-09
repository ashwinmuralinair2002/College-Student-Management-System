import { apiClient } from '../api/axios';
import type { Branch, BranchesListResponse, BranchResponse } from '../types/branch.types';

export const branchService = {
  async getAll(): Promise<Branch[]> {
    const response = await apiClient.get<BranchesListResponse>('/branches');
    return response.data.data.branches;
  },

  async getActive(): Promise<Branch[]> {
    const response = await apiClient.get<BranchesListResponse>('/branches/active');
    return response.data.data.branches;
  },

  async create(name: string): Promise<Branch> {
    const response = await apiClient.post<BranchResponse>('/branches', { name });
    return response.data.data.branch;
  },

  async updateName(id: string, name: string): Promise<Branch> {
    const response = await apiClient.patch<BranchResponse>(`/branches/${id}`, { name });
    return response.data.data.branch;
  },

  async updateStatus(id: string, isActive: boolean): Promise<Branch> {
    const response = await apiClient.patch<BranchResponse>(`/branches/${id}/status`, { isActive });
    return response.data.data.branch;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/branches/${id}`);
  },
};
