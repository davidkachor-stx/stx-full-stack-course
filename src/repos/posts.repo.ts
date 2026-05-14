import { and, eq, gte, lte } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable, postsTable } from 'src/services/drizzle/schema';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostExtendedSchema, PostSchema, PostShortSchema, PostWithCommentsModel } from 'src/types/posts/Post';

export function getPostsRepo(db: NodePgDatabase): IPostRepo {
  return {
    async createPost(post) {
      const newPost = await db.insert(postsTable).values(post).returning();
      return PostSchema.parse(newPost[0]);
    },

    async getPosts() {
      const list = await db.select().from(postsTable);
      return list.map(post => PostSchema.parse(post));
    },

    async getPostsShortList(params = {}) {
      const list = await db.select({
        id: postsTable.id,
        title: postsTable.title
      }).from(postsTable).where(and(
        params.minDate ? gte(postsTable.createdAt, params.minDate) : undefined,
        params.maxDate ? lte(postsTable.createdAt, params.maxDate) : undefined
      ));
      return list.map(post => PostShortSchema.parse(post));
    },

    async getPostById(id) {
      const result = await db.select()
        .from(postsTable)
        .leftJoin(postCommentsTable, eq(postsTable.id, postCommentsTable.postId))
        .where(eq(postsTable.id, id));

      const postsWithComments = result.reduce((acc, curr) => {
        const postId = curr.posts.id;

        acc[postId] ??= {
          ...curr.posts,
          comments: []
        };

        if (curr.post_comments) {
          acc[postId].comments.push(curr.post_comments);
        }

        return acc;
      }, {} as Record<string, PostWithCommentsModel>);

      return postsWithComments[id] 
        ? PostExtendedSchema.parse(postsWithComments[id])
       : null;
    },

    async updatePost(id, data) {
      const result = await db
        .update(postsTable)
        .set(data)
        .where(eq(postsTable.id, id))
        .returning();

      return result.length > 0 ? PostSchema.parse(result[0]) : null;
    }
  };
}