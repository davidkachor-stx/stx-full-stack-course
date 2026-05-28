import { FastifyPluginAsync } from 'fastify';
import { getPostById } from 'src/controllers/posts/get-post-by-id';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetSinglePostResSchema } from '../../schemas/posts/GetSinglePostResSchema';
import { updatePost } from 'src/controllers/posts/update-post';
import { deletePost } from 'src/controllers/posts/delete-post';
import { PatchPostReqSchema } from '../../schemas/posts/PatchPostReqSchema';
import { GetSinglePostWithCommentsSchema } from '../../schemas/posts/GetSinglePostWithCommentsSchema';
import { createPostHook } from 'src/api/hooks/post.hook';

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
    return post;
  });

  fastify.patch('/', {
    preHandler: [createPostHook({ fastify })],  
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
    return post;
  });

  fastify.delete('/', {
    preHandler: [createPostHook({ fastify, availableForAdmin: true })],
    schema: {
      response: {
        200: GetSinglePostResSchema
      },
      params: z.object({
        postId: z.string().uuid()
      })
    }
  }, async req => {
    const post = await deletePost({
      postsRepo: fastify.repos.postsRepo,
      id: req.params.postId
    });
    return post;
  });
};

export default routes;