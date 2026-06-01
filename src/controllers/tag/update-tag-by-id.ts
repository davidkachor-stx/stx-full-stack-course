import { HttpError } from 'src/errors/HttpError';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagInsertModel, TagModel } from 'src/types/tag/Tag';

export async function updateTagById(params: {
  tagsRepo: ITagRepo;
  tagId: TagModel['id'];
  data: Partial<TagInsertModel>;
}) {
  const tag = await params.tagsRepo.updateTagById(params.tagId, params.data);
  if (!tag) {
    throw new HttpError(404, 'Tag not found');
  }
  return tag;
}
