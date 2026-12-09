import { z } from 'zod';
import { AuditAction } from '../../domain/enums/AuditEnums.js';

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

export const auditLogIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid audit log ID'),
});

export const auditLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  performedBy: z.enum(['STUDENT', 'ADMIN']).optional(),
  action: z.nativeEnum(AuditAction).optional(),
  startDate: dateStringSchema.optional(),
  endDate: dateStringSchema.optional(),
});

export type AuditLogIdParam = z.infer<typeof auditLogIdParamSchema>;
export type AuditLogQueryInput = z.infer<typeof auditLogQuerySchema>;
