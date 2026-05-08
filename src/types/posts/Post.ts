import { postsTable } from 'src/services/drizzle/schema';
import { PostCommentModel } from '../post-comment/PostComment';

export type PostModel = typeof postsTable.$inferSelect;
export type PostWithCommentsModel = PostModel & { comments: PostCommentModel[] };
export type PostInsertModel = typeof postsTable.$inferInsert;
export type PostShortModel = Pick<PostModel, 'id' | 'title'>