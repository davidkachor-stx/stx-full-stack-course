import { HttpError } from 'src/errors/HttpError';
import { isUniqueViolation } from 'src/errors/isUniqueViolation';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagInsertModel } from 'src/types/tag/Tag';

export async function createTag(params: {
  tagsRepo: ITagRepo;
  data: TagInsertModel;
}) {
  try {
    return await params.tagsRepo.createTag(params.data);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new HttpError(409, 'Tag with this name already exists', error);
    }
    throw error;
  }
}
