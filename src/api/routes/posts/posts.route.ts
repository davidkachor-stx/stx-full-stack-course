import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { InsertPostReqSchema } from '../schemas/posts/InsertPostReqSchema';
import { GetSinglePostResSchema } from '../schemas/posts/GetSinglePostResSchema';
import { createPost } from 'src/controllers/posts/create-post';
import { getPostListPaginated } from 'src/controllers/posts/get-post-list-paginated';
import { GetPostsPaginatedResSchema } from '../schemas/posts/GetPostsPaginatedResSchema';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: GetPostsPaginatedResSchema
      },
      querystring: z.object({
        limit: z.coerce.number().int().positive(),
        page: z.coerce.number().int().positive(),
        search: z.string().optional(),
        minCommentsCount: z.coerce.number().int().min(0).default(0),
        tagIds: z.preprocess(
          value => value === undefined ? [] : Array.isArray(value) ? value : [value],
          z.array(z.string().uuid())
        )
      })
    }
  }, async req => {
    const posts = await getPostListPaginated({
      postsRepo: fastify.repos.postsRepo,
      limit: req.query.limit,
      page: req.query.page,
      search: req.query.search,
      minCommentsCount: req.query.minCommentsCount,
      tagIds: req.query.tagIds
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
    const { tagIds, ...postData } = req.body;
    const post = await createPost({
      postsRepo: fastify.repos.postsRepo,
      tagsToPostsRepo: fastify.repos.tagsToPostsRepo,
      transactionManager: fastify.transactionManager,
      insertModel: { ...postData, userID: req.user?.id },
      tagIds
    });
    return post;
  });
};

export default routes;