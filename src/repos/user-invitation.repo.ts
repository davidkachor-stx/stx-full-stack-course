import { and, desc, eq, or } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { userInvitationTable } from 'src/services/drizzle/schema';
import { HttpError } from 'src/api/errors/HttpError';
import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';
import { UserInvitationSchema } from 'src/types/user-invitation/UserInvitation';
import { z } from 'zod';

export function getUserInvitationRepo (db: NodePgDatabase): IUserInvitationRepo {
  return {
    async createUserInvitation(payload) {
      const invitations = await db.insert(userInvitationTable)
        .values(payload)
        .returning();

      return UserInvitationSchema.parse(invitations[0]);
    },

    async updateUserInvitation(id, payload) {
      const invitations = await db.update(userInvitationTable)
        .set(payload)
        .where(eq(userInvitationTable.id, id))
        .returning();

      if (!invitations[0]) { throw new HttpError(404, 'Invitation not found'); }

      return UserInvitationSchema.parse(invitations[0]);
    },

    async getUserInvitations() {
      const invitations = await db.select()
        .from(userInvitationTable)
        .where(or(
          eq(userInvitationTable.status, 'pending'),
          eq(userInvitationTable.status, 'revoked'),
          eq(userInvitationTable.status, 'expired')
        ))
        .orderBy(desc(userInvitationTable.createdAt));

      return z.array(UserInvitationSchema).parse(invitations);
    },

    async getPendingInvitation(email) {
      const invitations = await db.select()
        .from(userInvitationTable)
        .where(and(
          eq(userInvitationTable.email, email),
          eq(userInvitationTable.status, 'pending')
        ))
        .limit(1);

      return invitations.length > 0
        ? UserInvitationSchema.parse(invitations[0])
        : null;
    }
  };
}
