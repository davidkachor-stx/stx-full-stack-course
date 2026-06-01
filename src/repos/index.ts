import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getEntityRepo } from './entity.repo';
import { getPostsRepo } from './posts.repo';
import { getPostCommentsRepo } from './post-comments.repo';
import { getUserProfileRepo } from './user-profile.repo';
import { getUserInvitationRepo } from './user-invitation.repo';
import { getTagsRepo } from './tags.repo';

export function getRepos(db: NodePgDatabase) {
  return {
    entityRepo: getEntityRepo(db),
    postsRepo: getPostsRepo(db),
    postCommentsRepo: getPostCommentsRepo(db),
    userProfileRepo: getUserProfileRepo(db),
    userInvitationRepo: getUserInvitationRepo(db),
    tagsRepo: getTagsRepo(db)
  };
}

export type IRepos = ReturnType<typeof getRepos>;