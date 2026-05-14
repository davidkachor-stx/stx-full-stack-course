import { postCommentsTable } from 'src/services/drizzle/schema';
import { createSelectSchema } from 'drizzle-zod';

export const PostCommentSchema = createSelectSchema(postCommentsTable);

export type PostCommentModel = typeof postCommentsTable.$inferSelect;
export type PostCommentInsertModel = typeof postCommentsTable.$inferInsert;
