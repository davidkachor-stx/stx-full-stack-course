import { FastifyPluginAsync } from 'fastify';
import { getPostById } from 'src/controllers/posts/get-post-by-id';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetSinglePostResSchema } from '../../schemas/posts/GetSinglePostResSchema';
import { HttpError } from 'src/api/errors/HttpError';
import { updatePost } from 'src/controllers/posts/update-post';
import { PatchPostReqSchema } from '../../schemas/posts/PatchPostReqSchema';
import { GetSinglePostWithCommentsSchema } from '../../schemas/posts/GetSinglePostWithCommentsSchema';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();  

  fastify.get('/', {
    schema: {
      response: {
        200: GetSinglePostWithCommentsSchema
      },
      params: z.object({
        postId: z.string().uuid()
      })
    }
  }, async req => {
    const post = await getPostById({
      postsRepo: fastify.repos.postsRepo,
      postId: req.params.postId
    });
    if (!post) {
      throw new HttpError(404, 'Post not found');
    }
    return post;
  });

  fastify.patch('/', {
    schema: {
      response: {
        200: GetSinglePostResSchema
      },
      params: z.object({
        postId: z.string().uuid()
      }),
      body: PatchPostReqSchema
    }
  }, async req => {
    const post = await updatePost({
      postsRepo: fastify.repos.postsRepo,
      id: req.params.postId,
      updateModel: req.body
    });
    if (!post) {
      throw new HttpError(404, 'Post not found');
    }
    return post;
  });
};

export default routes;