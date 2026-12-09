import { z } from 'zod';

export function normalizeIndianPhone(raw: string): string {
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

  if (
    local.startsWith('.') ||
    local.endsWith('.') ||
    domain.startsWith('.') ||
    domain.endsWith('.')
  ) {
    return false;
  }

  return /\.[a-z]{2,}$/i.test(domain);
}

export const updateStudentProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be at most 100 characters')
    .regex(
      /^[A-Za-z\s'-]+$/,
      'Full name may only contain letters, spaces, hyphens, and apostrophes',
    )
    .regex(/(?:.*[A-Za-z]){2}/, 'Full name must contain at least 2 alphabetic characters'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .refine(isValidEmailStructure, {
      message: 'Please enter a valid email address with a valid domain',
    }),
  phone: z
    .string()
    .trim()
    .refine((val) => INDIAN_MOBILE_REGEX.test(normalizeIndianPhone(val)), {
      message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9',
    }),
});

export const suspendStudentSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Suspension reason is required')
    .max(500, 'Suspension reason must be at most 500 characters'),
});

export const deleteStudentSchema = z.object({
  confirmation: z.literal('DELETE', {
    error: 'Please type DELETE to confirm',
  }),
});

export type UpdateStudentProfileFormValues = z.infer<typeof updateStudentProfileSchema>;
export type SuspendStudentFormValues = z.infer<typeof suspendStudentSchema>;
export type DeleteStudentFormValues = z.infer<typeof deleteStudentSchema>;
