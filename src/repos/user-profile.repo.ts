import { count, eq, or, sql, asc, desc, SQL, AnyColumn } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { userProfileTable } from 'src/services/drizzle/schema';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileSchema } from 'src/types/user-profile/UserProfile';
import { z } from 'zod';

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

    transformSortQueryToSQL(sort) {
      return sort.reduce((acc, sortParam) => {
        const [direction, key] = sortParam.split(':');

        const fieldsMap: Record<string, AnyColumn> = {
          email: userProfileTable.email,
          firstName: userProfileTable.firstName,
          lastName: userProfileTable.lastName,
          role: userProfileTable.role,
          status: userProfileTable.status
        };

        if (!fieldsMap[key] || (direction !== 'asc' && direction !== 'desc')) {
          return acc;
        }

        const order = direction === 'asc' 
        ? asc(fieldsMap[key]) 
        : desc(fieldsMap[key]);

        acc.push(order);

        return acc;
      }, [] as SQL[]);
    },

    async getUserProfilesPaginated({ page, pageSize, search, orderBy = [] }) {

      const searchFilter = search 
        ? or(
          sql`similarity(${userProfileTable.firstName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.lastName}, ${search}) > 0.3`,
          sql`similarity(${userProfileTable.email}, ${search}) > 0.3`
        ) 
        : undefined;

      const orderBySQL = this.transformSortQueryToSQL(orderBy);

      const subQuery = db.select()
        .from(userProfileTable)
        .where(searchFilter)
        .orderBy(...orderBySQL)
        .as('filtered_users');

      const users = await db.select()
        .from(subQuery)
        .offset((page - 1) * pageSize)
        .limit(pageSize);

      const total = await db.select({ count: count() })
        .from(subQuery);

      return {
        data: z.array(UserProfileSchema).parse(users),
        total: total[0].count,
        page
      };
    }
  };
}