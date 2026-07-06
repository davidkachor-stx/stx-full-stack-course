import type { Redis } from 'ioredis';
import {
  RealtimeEvent,
  RealtimeEventInput
} from 'src/types/realtime/RealtimeEvent';

export const REALTIME_EVENTS_CHANNEL = 'realtime:events';

export interface IRealtimePublisher {
  publish(event: RealtimeEventInput): Promise<void>;
}

interface Logger {
  error(obj: unknown, msg?: string): void;
}

/**
 * Entity-agnostic realtime publisher. Any part of the API can push an event
 * onto the Redis channel that the standalone WebSocket server relays to
 * connected clients — it never talks to socket.io directly and knows nothing
 * about the domain type behind the payload.
 *
 * Delivery is best-effort: a Redis outage must never fail or roll back the HTTP
 * request that already committed the mutation, so errors are caught and logged.
 */
export function getRealtimePublisher(redis: Redis, logger?: Logger): IRealtimePublisher {
  return {
    async publish(input) {
      const event: RealtimeEvent = {
        ...input,
        emittedAt: new Date().toISOString()
      };

      try {
        await redis.publish(REALTIME_EVENTS_CHANNEL, JSON.stringify(event));
      } catch (error) {
        logger?.error(
          { error, room: input.room, event: input.event },
          'Failed to publish realtime event'
        );
      }
    }
  };
}
