import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client.js';
import { requireAuth } from '../middleware/auth.js';

export async function progressRoutes(app: FastifyInstance) {
  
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

  // 1. Record Playback Progress
  app.post('/api/progress', {
    schema: {
      description: 'Record or update current watch time / progress for a movie or TV show episode',
      tags: ['Playback Progress'],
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
        required: ['contentId', 'resumeTimeSeconds'],
        properties: {
          contentId: { type: 'string', description: 'Content UUID (Movie or TV Show container)' },
          episodeId: { type: 'string', nullable: true, description: 'Episode UUID (omit/null if movie)' },
          resumeTimeSeconds: { type: 'integer', minimum: 0, description: 'Seconds watched into the media' },
          isFinished: { type: 'boolean', default: false, description: 'Set to true when movie/episode reaches credits' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            profileId: { type: 'string' },
            contentId: { type: 'string' },
            episodeId: { type: 'string', nullable: true },
            resumeTimeSeconds: { type: 'integer' },
            isFinished: { type: 'boolean' },
            updatedAt: { type: 'string' },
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
      const { contentId, episodeId, resumeTimeSeconds, isFinished } = request.body as any;

      const profile = await verifyProfile(profileId, userId, reply);
      if (!profile) return;

      // Verify content exists
      const content = await prisma.content.findUnique({ where: { id: contentId } });
      if (!content) {
        return reply.status(404).send({ message: 'Content not found.' });
      }

      // If episodeId is provided, verify episode exists
      if (episodeId) {
        const episode = await prisma.episode.findUnique({ where: { id: episodeId } });
        if (!episode) {
          return reply.status(404).send({ message: 'Episode not found.' });
        }
      }

      // Upsert watch progress
      const targetEpisodeId = episodeId || null;
      
      const progress = await prisma.watchProgress.upsert({
        where: {
          profileId_contentId_episodeId: {
            profileId,
            contentId,
            episodeId: targetEpisodeId,
          },
        },
        update: {
          resumeTimeSeconds,
          isFinished: !!isFinished,
        },
        create: {
          profileId,
          contentId,
          episodeId: targetEpisodeId,
          resumeTimeSeconds,
          isFinished: !!isFinished,
        },
      });

      return progress;
    },
  });

  // 2. Get "Continue Watching" List
  app.get('/api/progress', {
    schema: {
      description: 'Get list of titles the active profile is currently watching, sorted by most recently viewed',
      tags: ['Playback Progress'],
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
              resumeTimeSeconds: { type: 'integer' },
              isFinished: { type: 'boolean' },
              updatedAt: { type: 'string' },
              content: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  thumbnailUrl: { type: 'string' },
                  backdropUrl: { type: 'string' },
                  isSeries: { type: 'boolean' },
                },
              },
              episode: {
                type: 'object',
                nullable: true,
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  episodeNumber: { type: 'integer' },
                  seasonId: { type: 'string' },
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

      // Fetch all unfinished progress items, sorted by recent activity
      const continueWatching = await prisma.watchProgress.findMany({
        where: {
          profileId,
          isFinished: false,
        },
        include: {
          content: true,
          episode: true,
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      return continueWatching;
    },
  });
}
