import { NodePgQueryResultHKT } from 'drizzle-orm/node-postgres';
import { PgDatabase } from 'drizzle-orm/pg-core';

// A database client that can be either the root connection or a transaction.
// Repo methods accept this so they can participate in a shared transaction.
export type DbClient = PgDatabase<NodePgQueryResultHKT>;

export interface ITransactionManager {
  execute<T>(runnable: (ctx: {
    rollback: () => Promise<void>
    tx: DbClient
  }) => Promise<T>): Promise<T>
}
