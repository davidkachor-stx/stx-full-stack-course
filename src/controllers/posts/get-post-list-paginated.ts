import { IPostRepo } from 'src/types/posts/IPostRepo';

export async function getPostListPaginated(params: {
  postsRepo: IPostRepo;
  limit: number;
  page: number;
  search?: string;
  minCommentsCount: number;
  tagIds: string[];
}) {
  const posts = await params.postsRepo.getPostsPaginated({
    limit: params.limit,
    page: params.page,
    search: params.search,
    minCommentsCount: params.minCommentsCount,
    tagIds: params.tagIds
  });
  return posts;
}