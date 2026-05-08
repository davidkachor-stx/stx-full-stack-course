import { and, eq, gte, lte } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable, postsTable } from 'src/services/drizzle/schema';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostWithCommentsModel } from 'src/types/posts/Post';

export function getPostsRepo(db: NodePgDatabase): IPostRepo {
  return {
    async createPost(post) {
      const newPost = await db.insert(postsTable).values(post).returning();
      return newPost[0];
    },

    async getPosts() {
      const list = await db.select().from(postsTable);
      return list;
    },

    async getPostsShortList(params = {}) {
      return db.select({
        id: postsTable.id,
        title: postsTable.title
      }).from(postsTable).where(and(
        params.minDate ? gte(postsTable.createdAt, params.minDate) : undefined,
        params.maxDate ? lte(postsTable.createdAt, params.maxDate) : undefined
      ));
    },

    async getPostById(id) {
      const list = await db.select()
        .from(postsTable)
        .leftJoin(postCommentsTable, eq(postsTable.id, postCommentsTable.postId))
        .where(eq(postsTable.id, id));

      const result = list.reduce((acc, curr) => {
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

      return result[id] ?? null;
    },

    async updatePost(id, data) {
      const updatedPost = await db
        .update(postsTable)
        .set(data)
        .where(eq(postsTable.id, id))
        .returning();

      return updatedPost[0] ?? null;
    }
  };
}