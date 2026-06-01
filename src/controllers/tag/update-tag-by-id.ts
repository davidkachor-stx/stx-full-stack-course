import { HttpError } from 'src/errors/HttpError';
import { isUniqueViolation } from 'src/errors/isUniqueViolation';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagInsertModel, TagModel } from 'src/types/tag/Tag';

export async function updateTagById(params: {
  tagsRepo: ITagRepo;
  tagId: TagModel['id'];
  data: Partial<TagInsertModel>;
}) {
  try {
    const tag = await params.tagsRepo.updateTagById(params.tagId, params.data);
    if (!tag) {
      throw new HttpError(404, 'Tag not found');
    }
    return tag;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new HttpError(409, 'Tag with this name already exists', error);
    }
    throw error;
  }
}
