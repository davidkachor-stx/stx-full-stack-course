import { Socket } from 'socket.io';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

type SocketNext = (err?: Error) => void;

/**
 * Pulls the JWT from (in priority order):
 *   1. socket.handshake.auth.token   — `io(url, { auth: { token } })`
 *   2. Authorization: Bearer <token>  header
 *   3. ?token=<token>                 query param
 */
function extractToken(socket: Socket): string | undefined {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.length > 0) {
    return authToken.replace('Bearer ', '');
  }

  const header = socket.handshake.headers.authorization;
  if (header) {
    return header.replace('Bearer ', '');
  }

  const queryToken = socket.handshake.query?.token;
  if (typeof queryToken === 'string' && queryToken.length > 0) {
    return queryToken;
  }

  return undefined;
}

/**
 * socket.io connection middleware that authenticates the handshake with the
 * same Supabase JWT + user-profile checks the REST API uses (see auth.hook.ts).
 * Rejected sockets never reach `connection`, so only valid, active users can
 * subscribe to rooms and receive events.
 */
export function createSocketAuthMiddleware(deps: {
  authService: IAuthService;
  userProfileRepo: IUserProfileRepo;
}) {
  return async function (socket: Socket, next: SocketNext): Promise<void> {
    try {
      const token = extractToken(socket);
      if (!token) {
        return next(new Error('Unauthorized: missing token'));
      }

      const userId = await deps.authService.getUserIdByToken(token);
      if (!userId) {
        return next(new Error('Unauthorized: invalid token'));
      }

      const userProfile = await deps.userProfileRepo.getUserProfileByID(userId);
      if (!userProfile) {
        return next(new Error('Unauthorized: user not found'));
      }

      if (userProfile.status === 'inactive') {
        return next(new Error('Unauthorized: account is deactivated'));
      }

      // Available to every handler as socket.data.user for the connection's life.
      socket.data.user = userProfile;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  };
}
