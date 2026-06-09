import { and, count, eq, isNull, or, sql, asc, desc, SQL, AnyColumn } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { userProfileTable } from 'src/services/drizzle/schema';
import { HttpError } from 'src/errors/HttpError';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileSchema, UserProfileSortParams } from 'src/types/user-profile/UserProfile';
import { z } from 'zod';

function transformSortToSQL(sort: UserProfileSortParams): SQL {
  const fieldsMap: Record<string, AnyColumn> = {
    email: userProfileTable.email,
    firstName: userProfileTable.firstName,
    lastName: userProfileTable.lastName,
    role: userProfileTable.role,
    status: userProfileTable.status
  };

  const [direction, key] = sort.split(':');
  return direction === 'asc' ? asc(fieldsMap[key]) : desc(fieldsMap[key]);
}

export function getUserProfileRepo (db: NodePgDatabase): IUserProfileRepo {
  return {
    async createUserProfile(payload) {
      const users = await db.insert(userProfileTable)
        .values(payload)
        .returning();

      return UserProfileSchema.parse(users[0]);
    },

    async updateUserProfile(id, payload) {
      const users = await db.update(userProfileTable)
        .set(payload)
        .where(eq(userProfileTable.id, id))
        .returning();

      if (!users[0]) { throw new HttpError(404, 'User not found'); }

      return UserProfileSchema.parse(users[0]);
    },

    async getUserProfileByID(id) {
      const user = await db.select()
        .from(userProfileTable)
        .where(and(eq(userProfileTable.id, id), isNull(userProfileTable.deletedAt)))
        .limit(1);

      return user.length > 0
        ? UserProfileSchema.parse(user[0])
        : null;
    },

    async getUserProfileByEmail(email) {
      const user = await db.select()
        .from(userProfileTable)
        .where(and(eq(userProfileTable.email, email), isNull(userProfileTable.deletedAt)))
        .limit(1);

      return user.length > 0
        ? UserProfileSchema.parse(user[0])
        : null;
    },

    async softDeleteUserProfile(id, tx) {
      const client = tx ?? db;
      const users = await client.update(userProfileTable)
        .set({ deletedAt: new Date() })
        .where(and(eq(userProfileTable.id, id), isNull(userProfileTable.deletedAt)))
        .returning();

      return users.length > 0
        ? UserProfileSchema.parse(users[0])
        : null;
    },

    async getUserProfilesPaginated({ page, pageSize, search, orderBy }) {
      const searchFilter = search
        ? or(
          sql`similarity(${userProfileTable.firstName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.lastName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.email}, ${search}) > 0.3`
        )
        : undefined;

      const orderBySQL = orderBy ? [transformSortToSQL(orderBy)] : [];

      const whereFilter = and(isNull(userProfileTable.deletedAt), searchFilter);

      const [users, totalResult] = await Promise.all([
        db.select()
          .from(userProfileTable)
          .where(whereFilter)
          .orderBy(...orderBySQL)
          .offset((page - 1) * pageSize)
          .limit(pageSize),
        db.select({ count: count() })
          .from(userProfileTable)
          .where(whereFilter)
      ]);

      return {
        data: z.array(UserProfileSchema).parse(users),
        total: totalResult[0].count,
        page
      };
    }
  };
}