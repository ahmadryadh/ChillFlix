import fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { config } from './config/index.js';
import { authRoutes } from './routes/auth.js';
import { catalogRoutes } from './routes/catalog.js';
import { watchlistRoutes } from './routes/watchlist.js';
import { progressRoutes } from './routes/progress.js';
import { getRedis } from './db/redis.js';

const app = fastify({
  logger: true,
});

// Connect Redis (non-blocking — errors won't crash the server)
try {
  await getRedis().connect();
} catch {
  // Redis unavailable at startup — will retry on demand
}

// Register CORS
await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin || /localhost|127\.0\.0\.1/.test(origin) || origin === config.frontendUrl) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-profile-id'],
});

// Register Swagger
await app.register(swagger, {
  openapi: {
    info: {
      title: 'ChillFlix Streaming API',
      description: 'RESTful API for the ChillFlix streaming platform. Complete with authentication, profile management, watchlist tracking, movie/show discovery, and playback watch progress tracking.',
      version: '1.0.0',
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token to authorize requests. Obtain the token from `/api/auth/login` or `/api/auth/signup`.',
        },
      },
    },
  },
});

// Register Swagger UI at /docs
await app.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: false,
  },
  staticCSP: true,
  transformStaticCSP: (header) => header,
});

// Register routes
await app.register(authRoutes);
await app.register(catalogRoutes);
await app.register(watchlistRoutes);
await app.register(progressRoutes);

// Root route (Redirect or simple welcome)
app.get('/', {
  schema: {
    hide: true,
  },
  handler: async (request, reply) => {
    return reply.redirect('/docs');
  },
});

// Health check endpoint
app.get('/health', {
  schema: {
    description: 'Check the server and database status',
    tags: ['System'],
    response: {
      200: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          timestamp: { type: 'string' },
          redis: { type: 'string' },
        },
      },
    },
  },
  handler: async (request, reply) => {
    let redisStatus = 'unavailable';
    try {
      await getRedis().ping();
      redisStatus = 'connected';
    } catch {
      redisStatus = 'unavailable';
    }
    return { status: 'OK', timestamp: new Date().toISOString(), redis: redisStatus };
  },
});

// Global Error Handler
app.setErrorHandler((error, request, reply) => {
  request.log.error(error);

  if (error.validation) {
    return reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: error.message,
      validation: error.validation,
    });
  }

  return reply.status(error.statusCode || 500).send({
    statusCode: error.statusCode || 500,
    error: error.name || 'Internal Server Error',
    message: error.message || 'An unexpected error occurred.',
  });
});

export default app;
