import { and, eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tagsToPostsTable } from 'src/services/drizzle/schema';
import { ITagsToPostsRepo } from 'src/types/tag/ITagsToPostsRepo';
import { TagsToPostSchema } from 'src/types/tag/Tag';

export function getTagsToPostsRepo(db: NodePgDatabase): ITagsToPostsRepo {
  return {
    async assign(postId, tagId) {
      const result = await db
        .insert(tagsToPostsTable)
        .values({ postId, tagId })
        .returning();

      return TagsToPostSchema.parse(result[0]);
    },

    async assignMany(postId, tagIds, tx) {
      const uniqueTagIds = [...new Set(tagIds)];
      if (uniqueTagIds.length === 0) {
        return;
      }

      const client = tx ?? db;
      await client
        .insert(tagsToPostsTable)
        .values(uniqueTagIds.map(tagId => ({ postId, tagId })));
    },

    async unassign(postId, tagId) {
      const result = await db
        .delete(tagsToPostsTable)
        .where(and(
          eq(tagsToPostsTable.postId, postId),
          eq(tagsToPostsTable.tagId, tagId)
        ))
        .returning();

      return result.length > 0;
    }
  };
}
