import { z } from 'zod';

const branchNameSchema = z
  .string()
  .trim()
  .min(2, 'Branch name must be at least 2 characters')
  .max(100, 'Branch name must be at most 100 characters')
  .regex(
    /^[A-Za-z0-9\s.&'-]+$/,
    'Branch name may only contain letters, numbers, spaces, periods, hyphens, apostrophes, and &',
  )
  .regex(
    /(?:.*[A-Za-z]){2}/,
    'Branch name must contain at least 2 alphabetic characters',
  );

export const branchIdParamSchema = z.object({
  id: z.string().uuid('Invalid branch ID'),
});

export const createBranchSchema = z.object({
  name: branchNameSchema,
});

export const updateBranchSchema = z.object({
  name: branchNameSchema,
});

export const updateBranchStatusSchema = z.object({
  isActive: z.boolean(),
});

export type BranchIdParam = z.infer<typeof branchIdParamSchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
export type UpdateBranchStatusInput = z.infer<typeof updateBranchStatusSchema>;
