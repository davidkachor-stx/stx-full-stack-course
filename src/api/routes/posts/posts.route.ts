import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetPostShortResSchema } from '../schemas/posts/GetPostShortResSchema';
import { getPostList } from 'src/controllers/posts/get-post-list';
import { z } from 'zod';
import { InsertPostReqSchema } from '../schemas/posts/InsertPostReqSchema';
import { GetSinglePostResSchema } from '../schemas/posts/GetSinglePostResSchema';
import { createPost } from 'src/controllers/posts/create-post';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: z.array(GetPostShortResSchema)
      },
      querystring: z.object({
        minDate: z.date().optional(),
        maxDate: z.date().optional()
      })
    }
  }, async req => {
    const posts = await getPostList({
      postsRepo: fastify.repos.postsRepo,
      minDate: req.query.minDate,
      maxDate: req.query.maxDate
    });
    return posts;
  });

  fastify.post('/', {
    schema: {
      response: {
        200: GetSinglePostResSchema
      },
      body: InsertPostReqSchema
    }
  }, async req => {
    const post = await createPost({
      postsRepo: fastify.repos.postsRepo,
      insertModel: req.body
    });
    return post;
  });
};

export default routes;