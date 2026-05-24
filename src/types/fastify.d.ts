import { IRepos } from 'src/repos';
import { IUUIDService } from 'src/services/uuid';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { ITransactionManager } from './ITransaction';
import { SupabaseClient } from '@supabase/supabase-js';
import { UserProfileSchema } from './user-profile/UserProfile';

// set context type
declare module 'fastify' {
  interface FastifyInstance {
    uuid: IUUIDService;
    db: NodePgDatabase;
    repos: IRepos;
    transactionManager: ITransactionManager;
    supabaseClient: SupabaseClient
  }

  interface FastifyRequest {
    user?: UserProfileSchema
  }
}