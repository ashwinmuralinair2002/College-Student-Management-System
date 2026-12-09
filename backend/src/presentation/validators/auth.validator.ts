import { z } from 'zod';
import { emailSchema, indianPhoneSchema, personFullNameSchema } from './common.validator.js';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerStudentSchema = z
  .object({
    fullName: personFullNameSchema,
    phone: indianPhoneSchema,
    email: emailSchema,
    branchId: z.string().uuid('Please select a valid branch'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be at most 100 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterStudentInput = z.infer<typeof registerStudentSchema>;
