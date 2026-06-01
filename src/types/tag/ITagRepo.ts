import { TagModel, TagInsertModel } from './Tag';

export interface ITagRepo {
  getTags(): Promise<TagModel[]>;
  getTagById(id: TagModel['id']): Promise<TagModel | null>;
  createTag(data: TagInsertModel): Promise<TagModel>;
  updateTagById(id: TagModel['id'], data: Partial<TagInsertModel>): Promise<TagModel | null>;
  deleteTagById(id: TagModel['id']): Promise<TagModel | null>;
}
