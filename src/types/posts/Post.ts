import { postsTable } from 'src/services/drizzle/schema';
import { PostCommentModel, PostCommentSchema } from '../post-comment/PostComment';
import { createSelectSchema } from 'drizzle-zod';

export const PostSchema = createSelectSchema(postsTable);

export const PostShortSchema = PostSchema.pick({ id: true, title: true, description: true });

export const PostExtendedSchema = PostSchema.extend({ comments: PostCommentSchema.array() });

export type PostModel = typeof postsTable.$inferSelect;
export type PostWithCommentsModel = PostModel & { comments: PostCommentModel[] };
export type PostInsertModel = typeof postsTable.$inferInsert;
export type PostShortModel = Pick<PostModel, 'id' | 'title' | 'description'>

export type PostPage = {
  data: PostShortModel[];
  page: number;
  totalPages: number;
}