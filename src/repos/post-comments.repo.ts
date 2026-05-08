import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable } from 'src/services/drizzle/schema';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';

export function getPostCommentsRepo(db: NodePgDatabase): IPostCommentRepo {
  return {
    async createComment(comment) {
      const newComment = await db.insert(postCommentsTable).values(comment).returning();
      return newComment[0];
    },

    async getCommentsByPostId(postId) {
      return db
        .select()
        .from(postCommentsTable)
        .where(eq(postCommentsTable.postId, postId));
    },

    async updateComment(id, data) {
      const updatedComment = await db
        .update(postCommentsTable)
        .set(data)
        .where(eq(postCommentsTable.id, id))
        .returning();

      return updatedComment[0] ?? null;
    }
  };
}
