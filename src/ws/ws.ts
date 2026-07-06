import 'src/services/env/env.service';
import http from 'http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { z } from 'zod';
import pino from 'pino';
import { createRedisClient } from 'src/services/redis/redis.service';
import { getDb } from 'src/services/drizzle/drizzle.service';
import { getRepos } from 'src/repos';
import { getAuthService } from 'src/services/supabase/supabase.service';
import { createSocketAuthMiddleware } from './socket-auth.middleware';
import {
  RealtimeEventSchema,
  roomName
} from 'src/types/realtime/RealtimeEvent';
import { REALTIME_EVENTS_CHANNEL } from 'src/services/realtime/realtime.service';

const log = pino({
  transport: process.env.NODE_ENV === 'local' ? { target: 'pino-pretty' } : undefined
});

// Entity-agnostic room subscription: clients join `<entity>:<id>` (e.g.
// `post:<uuid>`) without the server knowing what the entity is.
const RoomSubscriptionSchema = z.object({
  entity: z.string().min(1).max(64).regex(/^[a-z0-9_-]+$/i),
  id: z.string().min(1).max(128)
});

async function run() {
  const port = parseInt(process.env.WS_PORT || '4000');
  const host = process.env.HOST || '0.0.0.0';

  // Shared infra: DB (to look up user profiles during auth) + Supabase auth.
  const db = getDb({
    url: process.env.DATABASE_URL || '',
    logsEnabled: false
  });
  const repos = getRepos(db);
  const authService = getAuthService();

  const httpServer = http.createServer();
  const io = new Server(httpServer, {
    cors: { origin: true, credentials: true }
  });

  // --- Redis adapter: propagates socket.io broadcasts across every WS
  // instance, so `io.to(room).emit(...)` reaches sockets connected to any
  // node. Requires two dedicated connections (one for commands, one for the
  // subscriber side) — a single client cannot do both.
  const pubClient = createRedisClient();
  const subClient = pubClient.duplicate();
  pubClient.on('error', err => log.error({ err }, 'Redis adapter pub error'));
  subClient.on('error', err => log.error({ err }, 'Redis adapter sub error'));
  io.adapter(createAdapter(pubClient, subClient));

  // --- JWT auth on the handshake: only valid, active users get a connection.
  io.use(createSocketAuthMiddleware({ authService, userProfileRepo: repos.userProfileRepo }));

  io.on('connection', socket => {
    const user = socket.data.user;
    log.info({ socketId: socket.id, userId: user?.id }, 'Socket connected');

    // A client "opens" an entity (e.g. a post) by subscribing to its room with
    // `{ entity, id }`. All events published to that room are then delivered to
    // this socket until it unsubscribes or disconnects.
    socket.on('room:subscribe', (input: unknown, ack?: (res: unknown) => void) => {
      const parsed = RoomSubscriptionSchema.safeParse(input);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid subscription' });
        return;
      }
      const room = roomName(parsed.data.entity, parsed.data.id);
      socket.join(room);
      log.info({ socketId: socket.id, room }, 'Subscribed to room');
      ack?.({ ok: true, room });
    });

    socket.on('room:unsubscribe', (input: unknown, ack?: (res: unknown) => void) => {
      const parsed = RoomSubscriptionSchema.safeParse(input);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid subscription' });
        return;
      }
      const room = roomName(parsed.data.entity, parsed.data.id);
      socket.leave(room);
      ack?.({ ok: true, room });
    });

    socket.on('disconnect', reason => {
      log.info({ socketId: socket.id, reason }, 'Socket disconnected');
    });
  });

  // --- Manual Redis pub/sub bridge: the API server publishes entity mutations
  // onto REALTIME_EVENTS_CHANNEL as generic { room, event, payload } messages;
  // every WS instance subscribes and relays each one to its own connected
  // clients in the target room. This relay is entity-agnostic — it never
  // inspects the payload.
  //
  // We emit with `io.local` on purpose: because every instance receives the
  // pub/sub message, using the cross-instance `io.to(...)` would make each
  // instance re-broadcast to all others (via the adapter) and clients would
  // get one duplicate per instance. `io.local` delivers only to sockets
  // connected to THIS node, so each client receives the event exactly once.
  const eventsSub = createRedisClient();
  eventsSub.on('error', err => log.error({ err }, 'Redis events subscriber error'));
  await eventsSub.subscribe(REALTIME_EVENTS_CHANNEL);
  log.info({ channel: REALTIME_EVENTS_CHANNEL }, 'Subscribed to realtime events channel');

  eventsSub.on('message', (_channel, raw) => {
    const parsed = RealtimeEventSchema.safeParse(safeJsonParse(raw));
    if (!parsed.success) {
      log.warn({ raw }, 'Dropped malformed realtime event');
      return;
    }
    const event = parsed.data;
    io.local.to(event.room).emit(event.event, event.payload);
  });

  httpServer.listen(port, host, () => {
    log.info(`WebSocket server listening on ${host}:${port}`);
  });

  const shutdown = async () => {
    log.info('Shutting down WebSocket server');
    await io.close();
    await Promise.allSettled([
      eventsSub.quit(),
      pubClient.quit(),
      subClient.quit()
    ]);
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

run();
