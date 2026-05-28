import { IRepos } from 'src/repos';
import { IUUIDService } from 'src/services/uuid';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { ITransactionManager } from './ITransaction';
import { SupabaseClient } from '@supabase/supabase-js';
import { UserProfileSchema } from './user-profile/UserProfile';
import { Resend } from 'resend';

// set context type
declare module 'fastify' {
  interface FastifyInstance {
    uuid: IUUIDService;
    db: NodePgDatabase;
    repos: IRepos;
    transactionManager: ITransactionManager;
    supabaseClient: SupabaseClient
    emailService: Resend
  }

  interface FastifyRequest {
    user?: UserProfileSchema
  }
}