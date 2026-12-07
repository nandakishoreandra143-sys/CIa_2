import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/campusmap_notes'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  USE_IN_MEMORY_DB: z
    .enum(['true', 'false'])
    .default('false')
    .transform((val) => val === 'true'),
  AUTO_SEED_IN_MEMORY: z
    .enum(['true', 'false'])
    .default('true')
    .transform((val) => val === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
