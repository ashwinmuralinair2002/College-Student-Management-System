import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  POSTGRES_HOST: z.string().min(1),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_DATABASE: z.string().min(1),
  POSTGRES_USER: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().min(1).default('15m'),

  INITIAL_ADMIN_EMAIL: z.string().email(),
  INITIAL_ADMIN_PASSWORD: z.string().min(8),

  ALLOWED_FRONTEND_ORIGIN: z.string().url().optional(),
}).superRefine((data, ctx) => {
  if (data.NODE_ENV === 'production' && !data.ALLOWED_FRONTEND_ORIGIN) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ALLOWED_FRONTEND_ORIGIN'],
      message: 'ALLOWED_FRONTEND_ORIGIN is required in production',
    });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  ALLOWED_FRONTEND_ORIGIN: parsed.data.ALLOWED_FRONTEND_ORIGIN ?? 'http://localhost:5173',
};
export type EnvConfig = typeof env;
