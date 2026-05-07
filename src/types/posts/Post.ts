import { postsTable } from 'src/services/drizzle/schema';

export type PostModel = typeof postsTable.$inferSelect;
export type PostInsertModel = typeof postsTable.$inferInsert;
export type PostShortModel = Pick<PostModel, 'id' | 'title'>