import { z } from 'zod';
import { GetTagResSchema } from './GetTagResSchema';

export const GetTagsResSchema = z.array(GetTagResSchema);
