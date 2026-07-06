# Fastify-Drizzle-BE

## To run project

1. Clone the repository
2. Install dependencies
3. Set up environment variables based on EnvSchema
4. Run migrations with command npm run db:migration:run
5. Run docker-compose with command npm run local:env
6. Start the server with command npm run local
7. To open drizzle.studio use command npm run db:migration:studio

# Project structure

```
src/
├── api/                                      # API module
│   ├── api.ts                                # Server setup
│   ├── errors/                               # Error handling
│   ├── hooks/                                # Route hooks
│   ├── plugins/                              # Fastify plugins
│   └── routes/                               # API routes
│       ├── autohooks.ts                      # Hooks for automatic execution
│       ├── entity/                           # Group of routes for entities
│       │   ├── :entityId/                    # Dynamic routes with entityId parameter
│       │   │   └── entity-id.route.ts        # Operations with a specific entity
│       │   └── entities.route.ts             # General operations with entities
│       └── schemas/                          # Validation schemas for routes
│           ├── CreateEntityReqSchema.ts      # Schema for creating an entity
│           ├── GetEntityByIdRespSchema.ts    # Schema for getting an entity
│           └── UpdateEntityReqSchema.ts      # Schema for updating an entity
├── consumers/                                # Message queue consumers
├── controllers/                              # Controllers
│   ├── entity/                               # Entity controllers
│   │   ├── create-entity.ts                  # Create entity
│   │   ├── update-entity.ts                  # Update entity
│   │   ├── delete-entity.ts                  # Delete entity
│   │   ├── get-entity-by-id.ts               # Get entity by ID
│   │   └── get-entities.ts                   # Get entities
├── lambdas/                                  # Lambda functions
├── services/                                 # Services
│   ├── aws/                                  # AWS integrations
│   │   ├── cognito/                          # Authentication
│   │   ├── kms/                              # Encryption
│   │   ├── s3/                               # File storage
│   │   └── sqs/                              # Message queues
│   ├── drizzle/                              # Database
│   ├── env/                                  # Environment configuration
│   ├── sendgrid/                             # Email service
│   └── uuid/                                 # ID generation
├── repos/                                    # Database repositories
├── types/                                    # TypeScript types
├── ws/                                       # Standalone WebSocket (socket.io) server
```

# Real-time comment notifications (WebSocket + Redis pub/sub)

When a comment is created, updated, or deleted, every user currently viewing
that post receives the change in real time. The API server and the WebSocket
server run as **separate Node.js processes** and communicate only through Redis.

## Architecture

```
  REST client                            WebSocket client (browser)
      │  POST/PATCH/DELETE                       ▲  socket.io (JWT in handshake)
      ▼  /api/posts/:id/comments                 │
┌──────────────┐   PUBLISH            ┌────────────────────────┐
│  API server  │ ── realtime:events ─▶ │        Redis           │
│  (PORT 3000) │   { room, event,     │  (localhost:6379)      │
└──────────────┘     payload }         └────────────────────────┘
                                          │ SUBSCRIBE      ▲
                                          ▼                │ redis-adapter
                                   ┌────────────────────────┐  (multi-instance
                                   │   WebSocket server(s)   │   broadcast)
                                   │      (PORT 4000)        │
                                   └────────────────────────┘
                                          │ emit to room `post:<postId>`
                                          ▼
                                    subscribed sockets
```

- **API server** — after each mutation it `PUBLISH`es a generic event
  `{ room, event, payload }` to the Redis channel `realtime:events`. It never
  talks to socket.io. This goes through the injected, **entity-agnostic**
  `realtime` publisher (`src/services/realtime`) and is best-effort: a Redis
  outage never fails or rolls back the HTTP request.
- **WebSocket server** (`src/ws/ws.ts`) — authenticates each connection with the
  same Supabase JWT the REST API uses, then lets clients join any entity's room
  via the generic `room:subscribe` event. It `SUBSCRIBE`s to the channel and relays each
  event straight to its room — it never inspects the payload, so any entity can
  reuse the pipeline.
- **Redis** plays two roles: the pub/sub broker between the API and WS servers,
  and — via `@socket.io/redis-adapter` — the backplane that lets you run
  **multiple** WS instances behind a load balancer.

The publisher is entity-agnostic. Per-entity mapping (room name, event name,
payload) lives under `src/ws/entities/` — one file per entity, e.g.
`src/ws/entities/comment.ts` exporting `commentRealtimeEvent()`. To add realtime
for another entity, write an equivalent mapper beside it and call
`fastify.realtime.publish(...)` — no changes to the service or WS server.

> Note on duplicates: every WS instance receives the pub/sub message, so events
> are emitted with `io.local.to(room)` (this node's sockets only). Using the
> cross-instance `io.to(room)` there would deliver one duplicate per instance.

## Events

Server → client events (payload is the comment DTO, `CommentPayload` in
`src/types/comment-event/CommentEvent.ts`):

| Event             | When                     |
| ----------------- | ------------------------ |
| `comment.created` | a comment is created     |
| `comment.updated` | a comment is edited      |
| `comment.deleted` | a comment is soft-deleted |

Client → server events: `room:subscribe` / `room:unsubscribe`. Both take
`{ entity, id }` (e.g. `{ entity: 'post', id: '<uuid>' }`) and an optional ack
callback returning `{ ok, room }`. The server joins the `<entity>:<id>` room
without knowing the entity type, so any resource can reuse the same handlers.

## Local setup

1. **Redis** on `localhost:6379`:
   ```bash
   docker run -p 6379:6379 --name redis -d redis:7
   ```
2. Set env vars (already added to `.env`):
   ```
   PORT=3000            # API server (per the spec; any port works)
   WS_PORT=4000         # WebSocket server
   REDIS_URL=redis://localhost:6379
   ```
3. Run the two processes in separate terminals:
   ```bash
   npm run local        # API server   → http://localhost:3000
   npm run local:ws     # WS server    → ws://localhost:4000
   ```
4. Open `examples/realtime-comments-client.html` in a browser. Paste a valid
   Supabase JWT and a post UUID, click **Connect** → **Subscribe to post**,
   then create/update/delete comments via the REST API and watch them stream in.

Get a JWT by signing in through Supabase (the same token you send as
`Authorization: Bearer <token>` to the REST API works for the socket handshake).