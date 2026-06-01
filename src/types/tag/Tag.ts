import { tagsTable } from 'src/services/drizzle/schema';
import { createSelectSchema } from 'drizzle-zod';

export const TagSchema = createSelectSchema(tagsTable);

export type TagModel = typeof tagsTable.$inferSelect;
export type TagInsertModel = typeof tagsTable.$inferInsert;
