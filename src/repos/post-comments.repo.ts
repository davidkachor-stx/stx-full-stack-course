import { and, eq, isNull } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable } from 'src/services/drizzle/schema';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentSchema } from 'src/types/post-comment/PostComment';

export function getPostCommentsRepo(db: NodePgDatabase): IPostCommentRepo {
  return {
    async createComment(comment) {
      const newComment = await db.insert(postCommentsTable).values(comment).returning();
      return PostCommentSchema.parse(newComment[0]);
    },

    async getCommentById(commentId) {
      const comment = await db
        .select()
        .from(postCommentsTable)
        .where(and(eq(postCommentsTable.id, commentId), isNull(postCommentsTable.deletedAt)))
        .limit(1);
      return comment.length > 0 ? PostCommentSchema.parse(comment[0]) : null;
    },

    async getCommentsByPostId(postId) {
      const comments = await db
        .select()
        .from(postCommentsTable)
        .where(and(eq(postCommentsTable.postId, postId), isNull(postCommentsTable.deletedAt)));
      return comments.map(comment => PostCommentSchema.parse(comment));
    },

    async updateComment(id, data) {
      const updatedComment = await db
        .update(postCommentsTable)
        .set(data)
        .where(eq(postCommentsTable.id, id))
        .returning();
      return PostCommentSchema.parse(updatedComment[0]);
    },

    async deleteComment(id) {
      const deletedComment = await db
        .update(postCommentsTable)
        .set({ deletedAt: new Date() })
        .where(and(eq(postCommentsTable.id, id), isNull(postCommentsTable.deletedAt)))
        .returning();
      return deletedComment.length > 0 ? PostCommentSchema.parse(deletedComment[0]) : null;
    },

    async deleteCommentsByUserId(userID, tx) {
      const client = tx ?? db;
      await client
        .update(postCommentsTable)
        .set({ deletedAt: new Date() })
        .where(and(eq(postCommentsTable.userID, userID), isNull(postCommentsTable.deletedAt)));
    }
  };
}
