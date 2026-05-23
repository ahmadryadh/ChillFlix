import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client.js';
import { hashPassword, comparePassword, generateToken } from '../utils/security.js';
import { requireAuth } from '../middleware/auth.js';

export async function authRoutes(app: FastifyInstance) {
  // 1. User Signup
  app.post('/api/auth/signup', {
    schema: {
      description: 'Register a new ChillFlix user account',
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', description: 'Unique email address' },
          password: { type: 'string', minLength: 6, description: 'Minimum 6 character password' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            token: { type: 'string', description: 'JWT Access Token' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
              },
            },
            profile: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
              },
            },
          },
        },
        400: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { email, password } = request.body as any;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return reply.status(400).send({ message: 'Email address is already registered.' });
      }

      // Hash password and create user
      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          subscriptionActive: true,
        },
      });

      // Create a default profile for the user
      const profile = await prisma.profile.create({
        data: {
          name: 'Main Profile',
          isKid: false,
          userId: user.id,
        },
      });

      // Generate token
      const token = generateToken({ userId: user.id, email: user.email });

      return reply.status(201).send({
        token,
        user: { id: user.id, email: user.email },
        profile: { id: profile.id, name: profile.name },
      });
    },
  });

  // 2. User Login
  app.post('/api/auth/login', {
    schema: {
      description: 'Authenticate user and return JWT access token',
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
              },
            },
          },
        },
        400: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { email, password } = request.body as any;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return reply.status(400).send({ message: 'Invalid email or password.' });
      }

      const isValidPassword = await comparePassword(password, user.passwordHash);
      if (!isValidPassword) {
        return reply.status(400).send({ message: 'Invalid email or password.' });
      }

      const token = generateToken({ userId: user.id, email: user.email });

      return {
        token,
        user: { id: user.id, email: user.email },
      };
    },
  });

  // 3. Get User Profiles
  app.get('/api/profiles', {
    schema: {
      description: 'Fetch all profiles associated with the authorized user account',
      tags: ['Profiles'],
      security: [{ BearerAuth: [] }],
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              avatarUrl: { type: 'string', nullable: true },
              isKid: { type: 'boolean' },
              createdAt: { type: 'string' },
            },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const userId = request.user!.userId;
      const profiles = await prisma.profile.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      });
      return profiles;
    },
  });

  // 4. Create User Profile
  app.post('/api/profiles', {
    schema: {
      description: 'Create a new viewing profile (Maximum 5 profiles per account)',
      tags: ['Profiles'],
      security: [{ BearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 2, description: 'Profile display name' },
          avatarUrl: { type: 'string', format: 'uri', description: 'URL to avatar image' },
          isKid: { type: 'boolean', default: false, description: 'Restricts content to kid-friendly ratings' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            avatarUrl: { type: 'string', nullable: true },
            isKid: { type: 'boolean' },
          },
        },
        400: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async (request, reply) => {
      const userId = request.user!.userId;
      const { name, avatarUrl, isKid } = request.body as any;

      // Check current profile count
      const profileCount = await prisma.profile.count({ where: { userId } });
      if (profileCount >= 5) {
        return reply.status(400).send({ message: 'Profile limit reached. You can have up to 5 profiles.' });
      }

      const profile = await prisma.profile.create({
        data: {
          name,
          avatarUrl,
          isKid: !!isKid,
          userId,
        },
      });

      return reply.status(201).send(profile);
    },
  });
}
