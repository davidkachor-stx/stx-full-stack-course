import { tagsTable, tagsToPostsTable } from 'src/services/drizzle/schema';
import { createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

export const TagSchema = createSelectSchema(tagsTable);

export const TagShortSchema = z.object({
  id: z.string().uuid(),
  name: z.string()
});

export const TagsToPostSchema = createSelectSchema(tagsToPostsTable);

export type TagModel = typeof tagsTable.$inferSelect;
export type TagInsertModel = typeof tagsTable.$inferInsert;
export type TagShortModel = z.infer<typeof TagShortSchema>;
export type TagsToPostModel = typeof tagsToPostsTable.$inferSelect;
