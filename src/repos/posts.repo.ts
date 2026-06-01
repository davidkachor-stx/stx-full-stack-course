import { and, asc, count, countDistinct, desc, eq, exists, gte, inArray, isNotNull, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable, postsTable, tagsTable, tagsToPostsTable, userProfileTable } from 'src/services/drizzle/schema';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostExtendedSchema, PostSchema, PostShortSchema, PostWithCommentsModel } from 'src/types/posts/Post';
import { TagShortModel, TagsToPostSchema } from 'src/types/tag/Tag';
import z from 'zod';

export function getPostsRepo(db: NodePgDatabase): IPostRepo {
  return {
    async createPost(post, tagIds) {
      return db.transaction(async tx => {
        const newPost = await tx.insert(postsTable).values(post).returning();
        const created = PostSchema.parse(newPost[0]);

        const uniqueTagIds = [...new Set(tagIds)];
        if (uniqueTagIds.length > 0) {
          await tx
            .insert(tagsToPostsTable)
            .values(uniqueTagIds.map(tagId => ({ postId: created.id, tagId })));
        }

        return created;
      });
    },

    async getPosts() {
      const list = await db.select().from(postsTable).where(eq(postsTable.isDeleted, false));
      return list.map(post => PostSchema.parse(post));
    },

    async getPostsPaginated({ limit, page, search, minCommentsCount, tagIds }) {
      if (page < 1) {
        throw new Error('Page must be greater than 0');
      }
      const offset = (page - 1) * limit;

      const searchFilter = search
        ? sql`similarity(${postsTable.title}, ${search}) > 0.1 or similarity(${postsTable.description}, ${search}) > 0.1`
        : undefined;

      // Filter to posts assigned at least one of the given tags. Kept as a
      // correlated EXISTS so it doesn't restrict the tags aggregation below.
      const tagsFilter = tagIds.length > 0
        ? exists(
          db.select({ exists: sql`1` })
            .from(tagsToPostsTable)
            .where(and(
              eq(tagsToPostsTable.postId, postsTable.id),
              inArray(tagsToPostsTable.tagId, tagIds)
            ))
        )
        : undefined;

      const minCommentsCountFilter = (column: any) => minCommentsCount > 0
        ? gte(column, minCommentsCount)
        : undefined;

      const filteredPostsSubquery = db.select({
        id: postsTable.id,
        title: postsTable.title,
        description: postsTable.description,
        createdAt: postsTable.createdAt,
        commentsCount: countDistinct(postCommentsTable.id).as('commentsCount'),
        creatorId: sql<string>`${userProfileTable.id}`.as('creator_id'),
        creatorFirstName: sql<string>`${userProfileTable.firstName}`.as('creator_first_name'),
        creatorLastName: sql<string>`${userProfileTable.lastName}`.as('creator_last_name'),
        tags: sql<TagShortModel[]>`coalesce(jsonb_agg(distinct jsonb_build_object('id', ${tagsTable.id}, 'name', ${tagsTable.name})) filter (where ${tagsTable.id} is not null), '[]')`.as('tags')
      })
        .from(postsTable)
        .leftJoin(postCommentsTable, and(
          eq(postsTable.id, postCommentsTable.postId),
          eq(postCommentsTable.isDeleted, false)
        ))
        .leftJoin(userProfileTable, eq(postsTable.userID, userProfileTable.id))
        .leftJoin(tagsToPostsTable, eq(postsTable.id, tagsToPostsTable.postId))
        .leftJoin(tagsTable, eq(tagsToPostsTable.tagId, tagsTable.id))
        .groupBy(
          postsTable.id,
          userProfileTable.id,
          userProfileTable.firstName,
          userProfileTable.lastName
        )
        .where(and(
          searchFilter,
          tagsFilter,
          isNotNull(postsTable.userID),
          eq(postsTable.isDeleted, false)
        ))
        .having(minCommentsCountFilter(countDistinct(postCommentsTable.id)))
        .as('filtered_posts');

      const getTotalQuery = db.select({ total: count() })
        .from(filteredPostsSubquery);

      const getPostsQuery = db.select({
        id: filteredPostsSubquery.id,
        title: filteredPostsSubquery.title,
        description: filteredPostsSubquery.description,
        commentsCount: filteredPostsSubquery.commentsCount,
        creatorId: filteredPostsSubquery.creatorId,
        creatorFirstName: filteredPostsSubquery.creatorFirstName,
        creatorLastName: filteredPostsSubquery.creatorLastName,
        tags: filteredPostsSubquery.tags
      })
        .from(filteredPostsSubquery)
        .orderBy(
          desc(filteredPostsSubquery.createdAt),
          asc(filteredPostsSubquery.title),
          desc(filteredPostsSubquery.commentsCount)
        )
        .limit(limit)
        .offset(offset);

      const [data, [{ total }]] = await Promise.all([
        getPostsQuery,
        getTotalQuery
      ]);

      const totalPages = Math.ceil(Number(total) / limit);

      const transformedPosts = data
        .map(({ creatorId, creatorFirstName, creatorLastName, ...post }) => ({
        ...post,
        creator: {
          id: creatorId,
          firstName: creatorFirstName,
          lastName: creatorLastName
        }
      }));
        
      return {
        data: z.array(PostShortSchema).parse(transformedPosts),
        totalPages,
        page
      };
    },

    async getPostById(id) {
      const result = await db.select()
        .from(postsTable)
        .leftJoin(postCommentsTable, and(
          eq(postsTable.id, postCommentsTable.postId),
          eq(postCommentsTable.isDeleted, false)
        ))
        .where(and(eq(postsTable.id, id), eq(postsTable.isDeleted, false)));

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
    },

    async deletePost(id) {
      const result = await db
        .update(postsTable)
        .set({ isDeleted: true })
        .where(and(eq(postsTable.id, id), eq(postsTable.isDeleted, false)))
        .returning();

      return result.length > 0 ? PostSchema.parse(result[0]) : null;
    },

    async assignTag(postId, tagId) {
      const result = await db
        .insert(tagsToPostsTable)
        .values({ postId, tagId })
        .returning();

      return TagsToPostSchema.parse(result[0]);
    },

    async unassignTag(postId, tagId) {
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