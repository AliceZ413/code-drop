import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  server: {
    REDIS_URL: z.string(),
    BLOB_READ_WRITE_TOKEN: z.string(),
    VERCEL_BLOB_CALLBACK_URL: z.string(),
    TURSO_AUTH_TOKEN: z.string(),
    TURSO_DATABASE_URL: z.string(),
  },
  client: {},
  experimental__runtimeEnv: {},
});
