import { apiClient } from '../api/axios';
import type {
  AuditLog,
  AuditLogDetailResponse,
  AuditLogQuery,
  AuditLogsResponse,
  PaginatedAuditLogsData,
} from '../types/auditLog.types';

export const auditLogService = {
  async getAll(query: AuditLogQuery): Promise<PaginatedAuditLogsData> {
    const response = await apiClient.get<AuditLogsResponse>('/audit-logs', {
      params: {
        page: query.page,
        limit: query.limit,
        ...(query.performedBy ? { performedBy: query.performedBy } : {}),
        ...(query.action ? { action: query.action } : {}),
        ...(query.startDate ? { startDate: query.startDate } : {}),
        ...(query.endDate ? { endDate: query.endDate } : {}),
      },
    });
    return response.data.data;
  },

  async getById(id: string): Promise<AuditLog> {
    const response = await apiClient.get<AuditLogDetailResponse>(`/audit-logs/${id}`);
    return response.data.data.log;
  },
};
