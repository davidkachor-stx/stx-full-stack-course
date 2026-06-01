import { ITagRepo } from 'src/types/tag/ITagRepo';
import { TagInsertModel } from 'src/types/tag/Tag';

export async function createTag(params: {
  tagsRepo: ITagRepo;
  data: TagInsertModel;
}) {
  return params.tagsRepo.createTag(params.data);
}
