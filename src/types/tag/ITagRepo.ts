import { TagModel, TagInsertModel } from './Tag';

export interface ITagRepo {
  createTag(data: TagInsertModel): Promise<TagModel>;
  updateTagById(id: TagModel['id'], data: Partial<TagInsertModel>): Promise<TagModel | null>;
  deleteTagById(id: TagModel['id']): Promise<TagModel | null>;
}
