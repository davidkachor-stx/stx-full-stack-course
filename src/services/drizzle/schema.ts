import { uuid, pgTable, varchar, timestamp, index, boolean, unique } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const userProfileTable = pgTable('userProfile', {
  id: uuid().primaryKey().notNull(),
  email: varchar().notNull(),
  firstName: varchar().notNull(),
  lastName: varchar().notNull(),
  role: varchar({ enum: ['user', 'admin'] }).notNull().default('user'),
  status: varchar({ enum: ['active', 'inactive'] }).notNull().default('active'),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date()),
  isDeleted: boolean().notNull().default(false)
}, table => [
  index('user_name_email_trgm_idx')
    .using(
      'gin', 
      sql`${table.firstName} gin_trgm_ops`, 
      sql`${table.lastName} gin_trgm_ops`,
      sql`${table.email} gin_trgm_ops`
    )
]);

export const entityTable = pgTable('entities', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  title: varchar({ length: 255 }).notNull(),
  description: varchar({ length: 255 }),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date())
});

export const postsTable = pgTable('posts', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  title: varchar({ length: 255 }).notNull(),
  userID: uuid().references(() => userProfileTable.id),
  description: varchar({ length: 255 }).notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date()),
  isDeleted: boolean().notNull().default(false)
}, table => [
  index('posts_title_trgm_idx')
    .using(
      'gin', 
      sql`${table.title} gin_trgm_ops`, 
      sql`${table.description} gin_trgm_ops`
    )
]);

export const userInvitationTable = pgTable('user_invitations', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  email: varchar().notNull(),
  expireAt: timestamp().notNull(),
  status: varchar({ enum: ['pending', 'revoked', 'accepted'] })
    .notNull()
    .default('pending'),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date())
}, table => [
  index('user_invitations_email_idx').on(table.email),
  index('user_invitations_status_idx').on(table.status)
]);

export const postCommentsTable = pgTable('post_comments', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  postId: uuid('post_id').references(() => postsTable.id),
  userID: uuid().references(() => userProfileTable.id),
  text: varchar({ length: 300 }).notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date()),
  isDeleted: boolean().notNull().default(false)
});

export const tagsTable = pgTable('tags', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  name: varchar({ length: 255 }).notNull().unique(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date())
});

export const tagsToPostsTable = pgTable('tags_to_posts', {
  id: uuid().primaryKey().default(sql`uuid_generate_v4()`),
  tagId: uuid('tag_id').notNull().references(() => tagsTable.id, { onDelete: 'cascade' }),
  postId: uuid('post_id').notNull().references(() => postsTable.id, { onDelete: 'cascade' }),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow().$onUpdate(() => new Date())
}, table => [
  index('tags_to_posts_tag_id_idx').on(table.tagId),
  index('tags_to_posts_post_id_idx').on(table.postId),
  unique('tags_to_posts_tag_id_post_id_unique').on(table.tagId, table.postId)
]);