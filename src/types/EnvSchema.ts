import { z } from 'zod';

// DONT USE transform here
// because we are not overwriting process.env
export const EnvSchema = z.object({
  TZ: z.string().optional(),
  NODE_ENV: z.enum(['local', 'staging', 'production']),
  PORT: z.string(),
  HOST: z.string(),
  DATABASE_URL: z.string().url(),
  SWAGGER_USER: z.string(),
  SWAGGER_PWD: z.string().min(10),
  SUPABASE_URL: z.string(),
  SUPABASE_KEY: z.string(),
  RESEND_API_KEY: z.string(),
  RESEND_SENDER_EMAIL: z.string().email(),
  SIGNATURE_KEY: z.string(),
  // Redis pub/sub broker + standalone WebSocket server.
  // Read directly from process.env with in-code fallbacks, so optional here.
  REDIS_URL: z.string().optional(),
  WS_PORT: z.string().optional()
});

export type Env = z.infer<typeof EnvSchema>;