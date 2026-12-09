import mongoose from 'mongoose';
import type {
  AuditLogEntity,
  AuditLogQuery,
  CreateAuditLogInput,
  PaginatedAuditLogsResult,
} from '../../../../domain/entities/AuditLog.js';
import type { IAuditLogRepository } from '../../../../domain/repositories/IAuditLogRepository.js';
import { AuditLogModel, type AuditLogDocument } from '../models/AuditLogModel.js';

export class MongooseAuditLogRepository implements IAuditLogRepository {
  private toEntity(doc: {
    _id: unknown;
    action: AuditLogDocument['action'];
    performedBy: AuditLogDocument['performedBy'];
    target: AuditLogDocument['target'];
    description: string;
    changes?: AuditLogDocument['changes'];
    metadata?: AuditLogDocument['metadata'];
    createdAt: Date;
  }): AuditLogEntity {
    return {
      id: String(doc._id),
      action: doc.action,
      performedBy: doc.performedBy,
      target: doc.target,
      description: doc.description,
      changes: doc.changes ?? {},
      metadata: doc.metadata ?? {},
      createdAt: doc.createdAt,
    };
  }

  public async create(input: CreateAuditLogInput): Promise<void> {
    await AuditLogModel.create({
      action: input.action,
      performedBy: input.performedBy,
      target: input.target,
      description: input.description,
      changes: input.changes ?? {},
      metadata: input.metadata ?? {},
    });
  }

  public async findPaginated(query: AuditLogQuery): Promise<PaginatedAuditLogsResult> {
    const filter: Record<string, unknown> = {};

    if (query.performedBy) {
      filter['performedBy.role'] = query.performedBy;
    }

    if (query.action) {
      filter['action'] = query.action;
    }

    if (query.startDate || query.endDate) {
      const dateRange: Record<string, Date> = {};
      if (query.startDate) {
        dateRange['$gte'] = query.startDate;
      }
      if (query.endDate) {
        dateRange['$lte'] = query.endDate;
      }
      filter['createdAt'] = dateRange;
    }

    const skip = (query.page - 1) * query.limit;

    const [docs, total] = await Promise.all([
      AuditLogModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
      AuditLogModel.countDocuments(filter),
    ]);

    return {
      logs: docs.map((doc) => this.toEntity(doc)),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  }

  public async findById(id: string): Promise<AuditLogEntity | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    const doc = await AuditLogModel.findById(id).lean();
    return doc ? this.toEntity(doc) : null;
  }
}
