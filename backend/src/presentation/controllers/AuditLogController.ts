import type { Request, Response } from 'express';
import type { AuditLogService } from '../../application/services/AuditLogService.js';
import type { Role } from '../../domain/enums/UserEnums.js';
import type { AuditLogIdParam, AuditLogQueryInput } from '../validators/auditLog.validator.js';

export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  public getAll = async (_req: Request, res: Response): Promise<void> => {
    const query = res.locals['validatedQuery'] as AuditLogQueryInput;

    const startDate = query.startDate ? new Date(`${query.startDate}T00:00:00.000Z`) : undefined;
    const endDate = query.endDate ? new Date(`${query.endDate}T23:59:59.999Z`) : undefined;

    const result = await this.auditLogService.getAuditLogs({
      page: query.page,
      limit: query.limit,
      ...(query.performedBy ? { performedBy: query.performedBy as Role } : {}),
      ...(query.action ? { action: query.action } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as AuditLogIdParam;
    const log = await this.auditLogService.getAuditLogById(id);

    res.status(200).json({
      success: true,
      data: {
        log,
      },
    });
  };
}
