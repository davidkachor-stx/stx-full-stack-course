import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getEntityRepo } from './entity.repo';
import { getPostsRepo } from './posts.repo';

export function getRepos(db: NodePgDatabase) {
  return {
    entityRepo: getEntityRepo(db),
    postsRepo: getPostsRepo(db)
  };
}

export type IRepos = ReturnType<typeof getRepos>;