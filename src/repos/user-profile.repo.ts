import { count, eq, or, sql, asc, desc, SQL, AnyColumn } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { userProfileTable } from 'src/services/drizzle/schema';
import { HttpError } from 'src/api/errors/HttpError';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileSchema, UserProfileSortParams } from 'src/types/user-profile/UserProfile';
import { z } from 'zod';

function transformSortQueryToSQL(sort: UserProfileSortParams): SQL[] {
  const fieldsMap: Record<string, AnyColumn> = {
    email: userProfileTable.email,
    firstName: userProfileTable.firstName,
    lastName: userProfileTable.lastName,
    role: userProfileTable.role,
    status: userProfileTable.status
  };

  return sort.reduce((acc, sortParam) => {
    const [direction, key] = sortParam.split(':');
    if (!fieldsMap[key] || (direction !== 'asc' && direction !== 'desc')) { return acc; }
    acc.push(direction === 'asc' ? asc(fieldsMap[key]) : desc(fieldsMap[key]));
    return acc;
  }, [] as SQL[]);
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
        .where(eq(userProfileTable.id, id))
        .limit(1);

      return user.length > 0
        ? UserProfileSchema.parse(user[0])
        : null;
    },

    async getUserProfilesPaginated({ page, pageSize, search, orderBy = [] }) {
      const searchFilter = search
        ? or(
          sql`similarity(${userProfileTable.firstName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.lastName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.email}, ${search}) > 0.3`
        )
        : undefined;

      const orderBySQL = transformSortQueryToSQL(orderBy);

      const [users, totalResult] = await Promise.all([
        db.select()
          .from(userProfileTable)
          .where(searchFilter)
          .orderBy(...orderBySQL)
          .offset((page - 1) * pageSize)
          .limit(pageSize),
        db.select({ count: count() })
          .from(userProfileTable)
          .where(searchFilter)
      ]);

      return {
        data: z.array(UserProfileSchema).parse(users),
        total: totalResult[0].count,
        page
      };
    }
  };
}