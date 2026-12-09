import type {
  AuditLogEntity,
  AuditLogQuery,
  CreateAuditLogInput,
  PaginatedAuditLogsResult,
} from '../entities/AuditLog.js';

export interface IAuditLogRepository {
  create(input: CreateAuditLogInput): Promise<void>;
  findPaginated(query: AuditLogQuery): Promise<PaginatedAuditLogsResult>;
  findById(id: string): Promise<AuditLogEntity | null>;
}
