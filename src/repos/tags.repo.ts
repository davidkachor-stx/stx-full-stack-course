import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tagsTable } from 'src/services/drizzle/schema';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagSchema } from 'src/types/tag/Tag';

export function getTagsRepo(db: NodePgDatabase): ITagRepo {
  return {
    async getTags() {
      const tags = await db.select().from(tagsTable).orderBy(tagsTable.name);
      return tags.map(tag => TagSchema.parse(tag));
    },

    async getTagById(id) {
      const tags = await db.select().from(tagsTable).where(eq(tagsTable.id, id));
      return tags.length > 0 ? TagSchema.parse(tags[0]) : null;
    },

    async createTag(data) {
      const tag = await db.insert(tagsTable).values(data).returning();
      return TagSchema.parse(tag[0]);
    },

    async updateTagById(id, data) {
      const tags = await db
        .update(tagsTable)
        .set(data)
        .where(eq(tagsTable.id, id))
        .returning();
      return tags.length > 0 ? TagSchema.parse(tags[0]) : null;
    },

    async deleteTagById(id) {
      const tags = await db
        .delete(tagsTable)
        .where(eq(tagsTable.id, id))
        .returning();
      return tags.length > 0 ? TagSchema.parse(tags[0]) : null;
    }
  };
}
