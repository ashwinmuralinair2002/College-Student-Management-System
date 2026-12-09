import type {
  AuditLogEntity,
  AuditLogQuery,
  CreateAuditLogInput,
  PaginatedAuditLogsResult,
} from '../../domain/entities/AuditLog.js';
import { NotFoundError, ServiceUnavailableError } from '../../domain/errors/AppError.js';
import type { IAuditLogRepository } from '../../domain/repositories/IAuditLogRepository.js';
import { isMongoConnected } from '../../infrastructure/database/mongodb/mongoose.js';

const AUDIT_UNAVAILABLE_MESSAGE =
  'Unable to load audit logs. The audit logging service is temporarily unavailable. Please try again.';

export class AuditLogService {
  constructor(private readonly auditLogRepository: IAuditLogRepository) {}

  public async recordEvent(input: CreateAuditLogInput): Promise<void> {
    try {
      await this.auditLogRepository.create(input);
    } catch (error) {
      console.error(
        '[AuditLogError]',
        JSON.stringify({
          action: input.action,
          targetId: input.target.id,
          targetType: input.target.type,
          error: error instanceof Error ? error.message : 'Unknown audit logging error',
          timestamp: new Date().toISOString(),
        }),
      );
    }
  }

  public async getAuditLogs(query: AuditLogQuery): Promise<PaginatedAuditLogsResult> {
    if (!isMongoConnected()) {
      console.error('[AuditLogReadError] MongoDB is not connected.');
      throw new ServiceUnavailableError(AUDIT_UNAVAILABLE_MESSAGE);
    }

    try {
      return await this.auditLogRepository.findPaginated(query);
    } catch (error) {
      console.error('[AuditLogReadError]', error);
      throw new ServiceUnavailableError(AUDIT_UNAVAILABLE_MESSAGE);
    }
  }

  public async getAuditLogById(id: string): Promise<AuditLogEntity> {
    if (!isMongoConnected()) {
      console.error('[AuditLogReadError] MongoDB is not connected.');
      throw new ServiceUnavailableError(AUDIT_UNAVAILABLE_MESSAGE);
    }

    try {
      const log = await this.auditLogRepository.findById(id);
      if (!log) {
        throw new NotFoundError('Audit log not found');
      }
      return log;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      console.error('[AuditLogReadError]', error);
      throw new ServiceUnavailableError(AUDIT_UNAVAILABLE_MESSAGE);
    }
  }
}
