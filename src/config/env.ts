import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().default('jordan_pharmacy_super_secret_jwt_key_2026'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:3000'),
  CLOUDINARY_CLOUD_NAME: z.string().default('dyp92boyd'),
  CLOUDINARY_API_KEY: z.string().default('233967285136612'),
  CLOUDINARY_API_SECRET: z.string().default('Y5LU67RZs7OXev5SiRwDyIx1Su0'),
  CLOUDINARY_FOLDER: z.string().default('jordan_pharmacy'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Invalid environment variables:', _env.error.format());
  process.exit(1);
}

export const env = _env.data;
