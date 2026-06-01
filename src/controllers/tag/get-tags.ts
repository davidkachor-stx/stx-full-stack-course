import { ITagRepo } from 'src/types/tag/ITagRepo';

export async function getTags(params: {
  tagsRepo: ITagRepo;
}) {
  return params.tagsRepo.getTags();
}
