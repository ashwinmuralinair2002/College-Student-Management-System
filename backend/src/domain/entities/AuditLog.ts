import type { AuditAction, AuditTargetType } from '../enums/AuditEnums.js';
import type { Role } from '../enums/UserEnums.js';

export interface AuditActor {
  userId: string | null;
  name: string;
  role: Role;
}

export interface AuditTarget {
  id: string;
  type: AuditTargetType;
  name: string;
}

export interface AuditFieldChange {
  oldValue: string | number | boolean | null;
  newValue: string | number | boolean | null;
}

export type AuditChanges = Record<string, AuditFieldChange>;

export interface CreateAuditLogInput {
  action: AuditAction;
  performedBy: AuditActor;
  target: AuditTarget;
  description: string;
  changes?: AuditChanges;
  metadata?: Record<string, unknown>;
}

export interface AuditLogEntity {
  id: string;
  action: AuditAction;
  performedBy: AuditActor;
  target: AuditTarget;
  description: string;
  changes: AuditChanges;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface AuditLogQuery {
  page: number;
  limit: number;
  performedBy?: Role;
  action?: AuditAction;
  startDate?: Date;
  endDate?: Date;
}

export interface PaginatedAuditLogsResult {
  logs: AuditLogEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
