import { z } from 'zod';

/**
 * Single Redis pub/sub channel every entity publishes realtime mutations to
 * and the WebSocket server subscribes to. The event is entity-agnostic: it
 * only carries the target socket.io room, the client-facing event name, and an
 * opaque payload. Nothing here knows about comments, posts, or any domain type.
 */
export const RealtimeEventSchema = z.object({
  /** socket.io room to fan out to, e.g. `post:<uuid>`. */
  room: z.string().min(1),
  /** event name emitted to clients, e.g. `comment.created`. */
  event: z.string().min(1),
  /** opaque, JSON-serializable payload delivered to clients as-is. */
  payload: z.unknown(),
  emittedAt: z.string()
});

export type RealtimeEvent = z.infer<typeof RealtimeEventSchema>;

/** What a caller provides; the publisher stamps `emittedAt`. */
export type RealtimeEventInput = Pick<RealtimeEvent, 'room' | 'event' | 'payload'>;

/**
 * Canonical socket.io room name for one instance of an entity, e.g.
 * `roomName('post', '<uuid>')` → `post:<uuid>`. Shared by the publisher-side
 * mappers (which set `event.room`) and the WebSocket server's subscribe handler
 * so both sides agree on room naming without either knowing the entity type.
 */
export function roomName(entity: string, id: string): string {
  return `${entity}:${id}`;
}
