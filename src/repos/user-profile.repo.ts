import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { userProfileTable } from 'src/services/drizzle/schema';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileSchema } from 'src/types/user-profile/UserProfile';

export function getUserProfileRepo (db: NodePgDatabase): IUserProfileRepo {
  return {
    async createUserProfile(payload) {
      const users = await db.insert(userProfileTable)
        .values(payload)
        .returning();

      return UserProfileSchema.parse(users[0]);
    }
  };
}