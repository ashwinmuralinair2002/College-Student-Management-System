import { z } from 'zod';

export const studentIdParamSchema = z.object({
  id: z.string().uuid('Invalid student ID'),
});

export type StudentIdParam = z.infer<typeof studentIdParamSchema>;
