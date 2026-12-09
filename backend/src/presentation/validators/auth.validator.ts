import { z } from 'zod';

function normalizeIndianPhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s-]+/g, '');
  return cleaned.startsWith('+91') ? cleaned.slice(3) : cleaned;
}

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function isValidEmailStructure(email: string): boolean {
  if (email.includes('..')) {
    return false;
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return false;
  }

  const [local, domain] = parts;
  if (!local || !domain) {
    return false;
  }

  if (local.startsWith('.') || local.endsWith('.') || domain.startsWith('.') || domain.endsWith('.')) {
    return false;
  }

  return /\.[a-z]{2,}$/i.test(domain);
}

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerStudentSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name must be at most 120 characters')
      .regex(/^[A-Za-z\s.'-]+$/, 'Full name contains invalid characters')
      .regex(/(?:.*[A-Za-z]){2}/, 'Full name must contain at least 2 letters'),
    phone: z
      .string()
      .trim()
      .transform(normalizeIndianPhone)
      .refine((val) => INDIAN_MOBILE_REGEX.test(val), {
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9',
      }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .refine(isValidEmailStructure, {
        message: 'Please enter a valid email address with a valid domain',
      }),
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
