import { asc, count, desc, eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { postCommentsTable, postsTable } from 'src/services/drizzle/schema';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostExtendedSchema, PostSchema, PostShortSchema, PostWithCommentsModel } from 'src/types/posts/Post';

export function getPostsRepo(db: NodePgDatabase): IPostRepo {
  return {
    async createPost(post) {
      const newPost = await db.insert(postsTable).values(post).returning();
      return PostSchema.parse(newPost[0]);
    },

    async getPosts() {
      const list = await db.select().from(postsTable);
      return list.map(post => PostSchema.parse(post));
    },

    async getPostsPaginated({ limit, page, search }) {
      if (page < 1) {
        throw new Error('Page must be greater than 0');
      }
      const offset = (page - 1) * limit;

      const searchFilter = search
        ? sql`(${postsTable.title} % ${search}) or (${postsTable.description} % ${search})`
        : undefined;

      const getTotalQuery = db.select({ total: count() })
        .from(postsTable)
        .where(searchFilter);

      const getPostsQuery = db.select({
        id: postsTable.id,
        title: postsTable.title,
        description: postsTable.description,
        commentsCount: count(postCommentsTable.id)
      })
        .from(postsTable)
        .leftJoin(postCommentsTable, eq(postsTable.id, postCommentsTable.postId))
        .groupBy(postsTable.id)
        .where(searchFilter)
        .orderBy(
          desc(postsTable.createdAt),
          asc(postsTable.title),
          desc(count(postCommentsTable.id))
        )
        .limit(limit)
        .offset(offset);

      const [data, [{ total }]] = await Promise.all([
        getPostsQuery,
        getTotalQuery
      ]);

      const totalPages = Math.ceil(Number(total) / limit);
        
      return {
        data: data.map(post => PostShortSchema.parse(post)),
        totalPages,
        page
      };
    },

    async getPostById(id) {
      const result = await db.select()
        .from(postsTable)
        .leftJoin(postCommentsTable, eq(postsTable.id, postCommentsTable.postId))
        .where(eq(postsTable.id, id));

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
    }
  };
}