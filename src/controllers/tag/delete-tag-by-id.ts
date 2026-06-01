import { HttpError } from 'src/errors/HttpError';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagModel } from 'src/types/tag/Tag';

export async function deleteTagById(params: {
  tagsRepo: ITagRepo;
  tagId: TagModel['id'];
}) {
  const tag = await params.tagsRepo.deleteTagById(params.tagId);
  if (!tag) {
    throw new HttpError(404, 'Tag not found');
  }
  return true;
}
