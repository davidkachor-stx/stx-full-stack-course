import Redis, { RedisOptions } from 'ioredis';

export const DEFAULT_REDIS_URL = 'redis://localhost:6379';

export function getRedisUrl(): string {
  return process.env.REDIS_URL || DEFAULT_REDIS_URL;
}

/**
 * Creates a single ioredis connection.
 *
 * A given ioredis client can either issue regular commands OR be in
 * subscriber mode, never both. Callers that need to both publish and
 * subscribe (e.g. the socket.io redis adapter) must create two clients.
 */
export function createRedisClient(url: string = getRedisUrl(), options: RedisOptions = {}): Redis {
  return new Redis(url, {
    // Fail fast on boot problems instead of buffering commands forever.
    maxRetriesPerRequest: null,
    lazyConnect: false,
    ...options
  });
}
