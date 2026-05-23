import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client.js';
import { requireAuth } from '../middleware/auth.js';

export async function catalogRoutes(app: FastifyInstance) {
  
  // 1. Get Genres
  app.get('/api/genres', {
    schema: {
      description: 'Fetch all available genres/categories',
      tags: ['Catalog'],
      security: [{ BearerAuth: [] }],
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              slug: { type: 'string' },
            },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const genres = await prisma.genre.findMany({
        orderBy: { name: 'asc' },
      });
      return genres;
    },
  });

  // 2. Browse Content (Movies and TV Shows)
  app.get('/api/content', {
    schema: {
      description: 'Browse, filter, and search movies and TV shows',
      tags: ['Catalog'],
      security: [{ BearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          genre: { type: 'string', description: 'Filter by genre slug (e.g. action)' },
          type: { type: 'string', enum: ['movie', 'series'], description: 'Filter by content type' },
          search: { type: 'string', description: 'Search term for title or description' },
        },
      },
      headers: {
        type: 'object',
        properties: {
          'x-profile-id': { type: 'string', description: 'Pass profile ID to enable parental controls / kid rating filtering' },
        },
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              releaseYear: { type: 'integer' },
              rating: { type: 'string' },
              ratingScore: { type: 'number', nullable: true },
              thumbnailUrl: { type: 'string' },
              backdropUrl: { type: 'string' },
              videoUrl: { type: 'string', nullable: true },
              durationSeconds: { type: 'integer', nullable: true },
              isSeries: { type: 'boolean' },
              genres: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    genre: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        slug: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const { genre, type, search } = request.query as any;
      const profileId = request.headers['x-profile-id'] as string | undefined;

      // Base query filter
      const where: any = {};

      // 1. Parental Controls (Kid profile filtering)
      if (profileId) {
        const profile = await prisma.profile.findUnique({
          where: { id: profileId },
        });

        if (profile?.isKid) {
          // Exclude mature ratings
          where.rating = {
            notIn: ['TV-MA', 'R', 'NC-17'],
          };
        }
      }

      // 2. Filter by Type (Movie / TV Series)
      if (type) {
        where.isSeries = type === 'series';
      }

      // 3. Search text
      if (search) {
        where.OR = [
          { title: { contains: search } },
          { description: { contains: search } },
        ];
      }

      // 4. Filter by Genre Slug
      if (genre) {
        where.genres = {
          some: {
            genre: {
              slug: genre,
            },
          },
        };
      }

      // Execute query with relational loads
      const contentList = await prisma.content.findMany({
        where,
        include: {
          genres: {
            include: {
              genre: true,
            },
          },
        },
        orderBy: { releaseYear: 'desc' },
      });

      return contentList;
    },
  });

  // 3. Get Detailed Content by ID
  app.get('/api/content/:id', {
    schema: {
      description: 'Fetch complete metadata of a movie or TV Show. For series, returns full Season and Episode layout.',
      tags: ['Catalog'],
      security: [{ BearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', description: 'Content UUID' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            releaseYear: { type: 'integer' },
            rating: { type: 'string' },
            ratingScore: { type: 'number', nullable: true },
            thumbnailUrl: { type: 'string' },
            backdropUrl: { type: 'string' },
            videoUrl: { type: 'string', nullable: true },
            durationSeconds: { type: 'integer', nullable: true },
            isSeries: { type: 'boolean' },
            genres: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  genre: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                      slug: { type: 'string' },
                    },
                  },
                },
              },
            },
            seasons: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  seasonNumber: { type: 'integer' },
                  title: { type: 'string', nullable: true },
                  episodes: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        episodeNumber: { type: 'integer' },
                        title: { type: 'string' },
                        description: { type: 'string' },
                        videoUrl: { type: 'string' },
                        durationSeconds: { type: 'integer' },
                        thumbnailUrl: { type: 'string', nullable: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const { id } = request.params as any;

      const content = await prisma.content.findUnique({
        where: { id },
        include: {
          genres: {
            include: {
              genre: true,
            },
          },
          seasons: {
            include: {
              episodes: {
                orderBy: { episodeNumber: 'asc' },
              },
            },
            orderBy: { seasonNumber: 'asc' },
          },
        },
      });

      if (!content) {
        return reply.status(404).send({ message: 'Content not found.' });
      }

      return content;
    },
  });
}
