import { z } from 'zod';
import { emailSchema, indianPhoneSchema, personFullNameSchema } from './common.validator.js';

export const studentIdParamSchema = z.object({
  id: z.string().uuid('Invalid student ID'),
});

export const studentDirectoryQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  branchId: z.string().uuid('Invalid branch ID').optional(),
  accountStatus: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const updateStudentProfileSchema = z
  .object({
    fullName: personFullNameSchema,
    email: emailSchema,
    phone: indianPhoneSchema,
  })
  .strict();

export const suspendStudentSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(1, 'Suspension reason is required')
      .max(500, 'Suspension reason must be at most 500 characters'),
  })
  .strict();

export const deleteStudentSchema = z
  .object({
    confirmation: z.literal('DELETE', {
      error: 'Confirmation must be exact string "DELETE"',
    }),
  })
  .strict();

export type StudentIdParam = z.infer<typeof studentIdParamSchema>;
export type StudentDirectoryQueryInput = z.infer<typeof studentDirectoryQuerySchema>;
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
export type SuspendStudentInput = z.infer<typeof suspendStudentSchema>;
export type DeleteStudentInput = z.infer<typeof deleteStudentSchema>;
