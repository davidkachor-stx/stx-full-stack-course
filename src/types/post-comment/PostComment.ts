import { postCommentsTable } from 'src/services/drizzle/schema';

export type PostCommentModel = typeof postCommentsTable.$inferSelect;
export type PostCommentInsertModel = typeof postCommentsTable.$inferInsert;
