import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import type { AppBindings } from '../types'
import { config } from '../config'

const systemRoutes = new OpenAPIHono<AppBindings>()

// Health check route
const healthRoute = createRoute({
  method: 'get',
  path: '/health',
  tags: ['System'],
  summary: 'Health check',
  description: 'Check if the service is running and healthy',
  responses: {
    200: {
      description: 'Service is healthy',
      content: {
        'application/json': {
          schema: z.object({
            status: z.literal('healthy'),
            timestamp: z.string(),
            uptime: z.number(),
          }),
        },
      },
    },
  },
})

systemRoutes.openapi(healthRoute, (c) => {
  return c.json({
    status: 'healthy' as const,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// Version route
const versionRoute = createRoute({
  method: 'get',
  path: '/version',
  tags: ['System'],
  summary: 'Get API version',
  description: 'Returns the current API version and environment',
  responses: {
    200: {
      description: 'Version information',
      content: {
        'application/json': {
          schema: z.object({
            version: z.string(),
            environment: z.string(),
            node_version: z.string(),
            bun_version: z.string(),
          }),
        },
      },
    },
  },
})

systemRoutes.openapi(versionRoute, (c) => {
  return c.json({
    version: '0.1.0',
    environment: config.NODE_ENV,
    node_version: process.version,
    bun_version: Bun.version,
  })
})

export { systemRoutes }
