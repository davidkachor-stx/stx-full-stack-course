import { count, eq } from 'drizzle-orm';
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

    async getUserProfileByID(id) {
      const user = await db.select()
        .from(userProfileTable)
        .where(eq(userProfileTable.id, id))
        .limit(1);

      return user.length > 0
        ? UserProfileSchema.parse(user[0])
        : null;
    },

    async getUserProfilesPaginated({ page, pageSize }) {
      const users = await db.select()
        .from(userProfileTable)
        .offset((page - 1) * pageSize)
        .limit(pageSize);

      const total = await db.select({ count: count() })
        .from(userProfileTable);

      return {
        data: z.array(UserProfileSchema).parse(users),
        total: total[0].count,
        page
      };
    }
  };
}