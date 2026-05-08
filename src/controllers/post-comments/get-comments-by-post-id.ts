import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostModel } from 'src/types/posts/Post';

export async function getCommentsByPostId(params: {
  postCommentsRepo: IPostCommentRepo;
  postId: PostModel['id'];
}) {
  const comments = await params.postCommentsRepo.getCommentsByPostId(params.postId);
  return comments;
}
