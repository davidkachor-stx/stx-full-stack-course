import { IPostRepo } from 'src/types/posts/IPostRepo';

export async function getPostListPaginated(params: {
  postsRepo: IPostRepo;
  limit: number;
  page: number;
}) {
  const posts = await params.postsRepo.getPostsPaginated({
    limit: params.limit,
    page: params.page
  });
  return posts;
}