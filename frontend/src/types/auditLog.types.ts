export type AuditAction =
  | 'STUDENT_REGISTERED'
  | 'STUDENT_APPROVED'
  | 'STUDENT_REJECTED'
  | 'STUDENT_NAME_UPDATED'
  | 'STUDENT_EMAIL_UPDATED'
  | 'STUDENT_PHONE_UPDATED'
  | 'STUDENT_SUSPENDED'
  | 'STUDENT_REACTIVATED'
  | 'STUDENT_DELETED'
  | 'BRANCH_CREATED'
  | 'BRANCH_UPDATED'
  | 'BRANCH_ACTIVATED'
  | 'BRANCH_DEACTIVATED';

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  STUDENT_REGISTERED: 'New User Registration',
  STUDENT_APPROVED: 'Student Approved',
  STUDENT_REJECTED: 'Student Rejected',
  STUDENT_NAME_UPDATED: 'Name Changed',
  STUDENT_EMAIL_UPDATED: 'Email Changed',
  STUDENT_PHONE_UPDATED: 'Phone Number Changed',
  STUDENT_SUSPENDED: 'Student Suspended',
  STUDENT_REACTIVATED: 'Student Reactivated',
  STUDENT_DELETED: 'Student Deleted',
  BRANCH_CREATED: 'Branch Created',
  BRANCH_UPDATED: 'Branch Updated',
  BRANCH_ACTIVATED: 'Branch Activated',
  BRANCH_DEACTIVATED: 'Branch Deactivated',
};

export interface AuditFieldChange {
  oldValue: string | number | boolean | null;
  newValue: string | number | boolean | null;
}

export interface AuditLog {
  id: string;
  action: AuditAction;
  performedBy: {
    userId: string | null;
    name: string;
    role: 'STUDENT' | 'ADMIN';
  };
  target: {
    id: string;
    type: 'STUDENT' | 'BRANCH';
    name: string;
  };
  description: string;
  changes: Record<string, AuditFieldChange>;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AuditLogQuery {
  page: number;
  limit: number;
  performedBy?: 'STUDENT' | 'ADMIN';
  action?: AuditAction;
  startDate?: string;
  endDate?: string;
}

export interface PaginatedAuditLogsData {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuditLogsResponse {
  success: boolean;
  data: PaginatedAuditLogsData;
}

export interface AuditLogDetailResponse {
  success: boolean;
  data: {
    log: AuditLog;
  };
}
