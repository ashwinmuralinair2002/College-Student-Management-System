import { z } from 'zod';

export function normalizeIndianPhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s-]+/g, '');
  return cleaned.startsWith('+91') ? cleaned.slice(3) : cleaned;
}

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function isValidEmailStructure(email: string): boolean {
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

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeIndianPhone)
  .refine((val) => INDIAN_MOBILE_REGEX.test(val), {
    message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9',
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .refine(isValidEmailStructure, {
    message: 'Please enter a valid email address with a valid domain',
  });

export const personFullNameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(100, 'Full name must be at most 100 characters')
  .regex(
    /^[A-Za-z\s'-]+$/,
    'Full name may only contain letters, spaces, hyphens, and apostrophes',
  )
  .regex(/(?:.*[A-Za-z]){2}/, 'Full name must contain at least 2 alphabetic characters');
