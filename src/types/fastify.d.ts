import { IRepos } from 'src/repos';
import { IUUIDService } from 'src/services/uuid';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { ITransactionManager } from './ITransaction';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { UserProfileSchema } from './user-profile/UserProfile';
import { IEmailService } from 'src/services/resend/resend.service';
import { ISignatureService } from 'src/services/signature/signature.service';
import { IRealtimePublisher } from 'src/services/realtime/realtime.service';

// set context type
declare module 'fastify' {
  interface FastifyInstance {
    uuid: IUUIDService;
    db: NodePgDatabase;
    repos: IRepos;
    transactionManager: ITransactionManager;
    authService: IAuthService
    emailService: IEmailService
    signatureService: ISignatureService
    realtime: IRealtimePublisher
  }

  interface FastifyRequest {
    user?: UserProfileSchema
  }
}