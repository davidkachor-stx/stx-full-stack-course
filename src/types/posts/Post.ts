import { postsTable } from 'src/services/drizzle/schema';
import { PostCommentModel, PostCommentSchema } from '../post-comment/PostComment';
import { TagShortSchema } from '../tag/Tag';
import { createSelectSchema } from 'drizzle-zod';
import z from 'zod';

export const PostSchema = createSelectSchema(postsTable);

export const PostShortSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  commentsCount: z.number(),
  creator: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string()
  }),
  tags: z.array(TagShortSchema)
});

export const PostExtendedSchema = PostSchema.extend({ comments: PostCommentSchema.array() });

export type PostModel = typeof postsTable.$inferSelect;
export type PostWithCommentsModel = PostModel & { comments: PostCommentModel[] };
export type PostInsertModel = typeof postsTable.$inferInsert;
export type PostShortModel = z.infer<typeof PostShortSchema>;

export type PostPage = {
  data: PostShortModel[];
  page: number;
  totalPages: number;
}