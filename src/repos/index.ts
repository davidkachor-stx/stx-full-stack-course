import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getEntityRepo } from './entity.repo';
import { getPostsRepo } from './posts.repo';
import { getPostCommentsRepo } from './post-comments.repo';

export function getRepos(db: NodePgDatabase) {
  return {
    entityRepo: getEntityRepo(db),
    postsRepo: getPostsRepo(db),
    postCommentsRepo: getPostCommentsRepo(db)
  };
}

export type IRepos = ReturnType<typeof getRepos>;