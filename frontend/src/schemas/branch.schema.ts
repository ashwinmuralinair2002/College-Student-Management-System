import { z } from 'zod';

export const branchSchema = z.object({
  name: z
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
    ),
});

export type BranchFormValues = z.infer<typeof branchSchema>;
