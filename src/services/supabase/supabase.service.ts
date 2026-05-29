import { createClient } from '@supabase/supabase-js';
import { HttpError } from 'src/api/errors/HttpError';

const HUNDRED_YEARS_IN_HOURS = 100 * 365 * 24;

export interface IAuthService {
  getUserIdByToken(token?: string): Promise<string | null>;
  createUser(params: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<{ id: string }>;
  deleteUser(userID: string): Promise<void>;
  signInWithPassword(params: {
    email: string;
    password: string;
  }): Promise<{ accessToken: string; refreshToken: string }>;
  banUser(userID: string): Promise<void>;
  unbanUser(userID: string): Promise<void>;
}

export function getAuthService(): IAuthService {
  const client = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );

  return {
    async getUserIdByToken(token) {
      const { data: { user } } = await client.auth.getUser(token);
      return user?.id ?? null;
    },

    async createUser(params) {
      const result = await client.auth.admin.createUser({
        email: params.email,
        password: params.password,
        user_metadata: {
          first_name: params.firstName,
          last_name: params.lastName
        }
      });

      if (result.error) {
        throw new HttpError(500, 'Failed to sign up', result.error);
      }

      return { id: result.data.user.id };
    },

    async deleteUser(userID) {
      await client.auth.admin.deleteUser(userID);
    },

    async signInWithPassword(params) {
      const result = await client.auth.signInWithPassword({
        email: params.email,
        password: params.password
      });

      if (result.error) {
        throw new HttpError(500, 'Failed to sign in', result.error);
      }

      return {
        accessToken: result.data.session.access_token,
        refreshToken: result.data.session.refresh_token
      };
    },

    async banUser(userID) {
      const result = await client.auth.admin.updateUserById(userID, {
        ban_duration: `${HUNDRED_YEARS_IN_HOURS}h`
      });

      if (result.error) {
        throw new HttpError(500, 'Failed to ban user in Supabase', { details: result.error.message });
      }
    },

    async unbanUser(userID) {
      const result = await client.auth.admin.updateUserById(userID, {
        ban_duration: 'none'
      });

      if (result.error) {
        throw new HttpError(500, 'Failed to unban user in Supabase', { details: result.error.message });
      }
    }
  };
}
