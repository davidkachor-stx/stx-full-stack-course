import { and, eq, gte, lte } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postsTable } from 'src/services/drizzle/schema';
import { IPostRepo } from 'src/types/posts/IPostRepo';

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
      const list = await db.select().from(postsTable).where(eq(postsTable.id, id));
      return list[0] ?? null;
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