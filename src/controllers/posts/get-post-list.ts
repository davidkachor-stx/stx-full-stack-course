import { IPostRepo } from 'src/types/posts/IPostRepo';

export async function getPostList(params: {
  postsRepo: IPostRepo;
  minDate?: Date;
  maxDate?: Date;
}) {
  const posts = await params.postsRepo.getPostsShortList({
    minDate: params.minDate,
    maxDate: params.maxDate
  });
  return posts;
}