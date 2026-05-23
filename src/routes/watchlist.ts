import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client.js';
import { requireAuth } from '../middleware/auth.js';

export async function watchlistRoutes(app: FastifyInstance) {
  
  // Helper: Verify profile belongs to user
  async function verifyProfile(profileId: string | undefined, userId: string, reply: any) {
    if (!profileId) {
      reply.status(400).send({ message: 'x-profile-id header is required.' });
      return null;
    }

    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
    });

    if (!profile || profile.userId !== userId) {
      reply.status(404).send({ message: 'Profile not found or access denied.' });
      return null;
    }

    return profile;
  }

  // 1. Get Profile Watchlist
  app.get('/api/watchlist', {
    schema: {
      description: 'Get all movies and TV shows in a profile\'s watchlist',
      tags: ['Watchlist'],
      security: [{ BearerAuth: [] }],
      headers: {
        type: 'object',
        required: ['x-profile-id'],
        properties: {
          'x-profile-id': { type: 'string', description: 'Active Profile UUID' },
        },
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdAt: { type: 'string' },
              content: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  thumbnailUrl: { type: 'string' },
                  backdropUrl: { type: 'string' },
                  rating: { type: 'string' },
                  isSeries: { type: 'boolean' },
                },
              },
            },
          },
        },
        400: { type: 'object', properties: { message: { type: 'string' } } },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const userId = request.user!.userId;
      const profileId = request.headers['x-profile-id'] as string;

      const profile = await verifyProfile(profileId, userId, reply);
      if (!profile) return;

      const watchlist = await prisma.watchlist.findMany({
        where: { profileId },
        include: {
          content: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return watchlist;
    },
  });

  // 2. Add Content to Watchlist
  app.post('/api/watchlist', {
    schema: {
      description: 'Add a movie or TV show to the profile\'s watchlist',
      tags: ['Watchlist'],
      security: [{ BearerAuth: [] }],
      headers: {
        type: 'object',
        required: ['x-profile-id'],
        properties: {
          'x-profile-id': { type: 'string', description: 'Active Profile UUID' },
        },
      },
      body: {
        type: 'object',
        required: ['contentId'],
        properties: {
          contentId: { type: 'string', description: 'Content UUID to add' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            profileId: { type: 'string' },
            contentId: { type: 'string' },
            createdAt: { type: 'string' },
          },
        },
        400: { type: 'object', properties: { message: { type: 'string' } } },
        404: { type: 'object', properties: { message: { type: 'string' } } },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const userId = request.user!.userId;
      const profileId = request.headers['x-profile-id'] as string;
      const { contentId } = request.body as any;

      const profile = await verifyProfile(profileId, userId, reply);
      if (!profile) return;

      // Verify content exists
      const content = await prisma.content.findUnique({ where: { id: contentId } });
      if (!content) {
        return reply.status(404).send({ message: 'Content not found.' });
      }

      // Check if already in watchlist
      const existing = await prisma.watchlist.findUnique({
        where: {
          profileId_contentId: { profileId, contentId },
        },
      });

      if (existing) {
        return reply.status(400).send({ message: 'Content is already in your watchlist.' });
      }

      const watchlistItem = await prisma.watchlist.create({
        data: {
          profileId,
          contentId,
        },
      });

      return reply.status(201).send(watchlistItem);
    },
  });

  // 3. Remove Content from Watchlist
  app.delete('/api/watchlist/:contentId', {
    schema: {
      description: 'Remove a movie or TV show from the profile\'s watchlist',
      tags: ['Watchlist'],
      security: [{ BearerAuth: [] }],
      headers: {
        type: 'object',
        required: ['x-profile-id'],
        properties: {
          'x-profile-id': { type: 'string', description: 'Active Profile UUID' },
        },
      },
      params: {
        type: 'object',
        required: ['contentId'],
        properties: {
          contentId: { type: 'string', description: 'Content UUID to remove' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        404: { type: 'object', properties: { message: { type: 'string' } } },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const userId = request.user!.userId;
      const profileId = request.headers['x-profile-id'] as string;
      const { contentId } = request.params as any;

      const profile = await verifyProfile(profileId, userId, reply);
      if (!profile) return;

      // Check if item exists in watchlist
      const item = await prisma.watchlist.findUnique({
        where: {
          profileId_contentId: { profileId, contentId },
        },
      });

      if (!item) {
        return reply.status(404).send({ message: 'Watchlist item not found.' });
      }

      await prisma.watchlist.delete({
        where: {
          profileId_contentId: { profileId, contentId },
        },
      });

      return { message: 'Removed from watchlist successfully.' };
    },
  });
}
