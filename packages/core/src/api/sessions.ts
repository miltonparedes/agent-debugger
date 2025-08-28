import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import type { AppBindings } from '../types'
import { SessionRepository } from '../repositories/sessions'
import { AgentRepository } from '../repositories/agents'
import { 
  SessionSchema,
  CreateSessionSchema,
  MessageSchema,
  ErrorSchema 
} from '../schemas'

const sessionRoutes = new OpenAPIHono<AppBindings>()
const sessionRepo = new SessionRepository()
const agentRepo = new AgentRepository()

// Create session
const createSessionRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Sessions'],
  summary: 'Create a new session',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateSessionSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Session created',
      content: {
        'application/json': {
          schema: SessionSchema,
        },
      },
    },
    400: {
      description: 'Invalid request',
      content: {
        'application/json': {
          schema: ErrorSchema,
        },
      },
    },
    404: {
      description: 'Agent not found',
      content: {
        'application/json': {
          schema: ErrorSchema,
        },
      },
    },
  },
})

sessionRoutes.openapi(createSessionRoute, async (c) => {
  const data = c.req.valid('json')
  
  // Verify agent exists
  const agent = await agentRepo.findById(data.agentId)
  if (!agent) {
    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Agent not found',
        },
      },
      404
    )
  }
  
  const session = await sessionRepo.create(data)
  return c.json(session, 201)
})

// Get session by ID
const getRoute = createRoute({
  method: 'get',
  path: '/{id}',
  tags: ['Sessions'],
  summary: 'Get session by ID',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Session details',
      content: {
        'application/json': {
          schema: SessionSchema.extend({
            messages: z.array(MessageSchema).optional(),
          }),
        },
      },
    },
    404: {
      description: 'Session not found',
      content: {
        'application/json': {
          schema: ErrorSchema,
        },
      },
    },
  },
})

sessionRoutes.openapi(getRoute, async (c) => {
  const { id } = c.req.valid('param')
  const includeMessages = c.req.query('includeMessages') === 'true'
  
  const session = await sessionRepo.findById(id)
  if (!session) {
    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Session not found',
        },
      },
      404
    )
  }
  
  if (includeMessages) {
    const messages = await sessionRepo.getMessages(id)
    return c.json({ ...session, messages })
  }
  
  return c.json(session)
})

// Get session messages
const getMessagesRoute = createRoute({
  method: 'get',
  path: '/{id}/messages',
  tags: ['Sessions'],
  summary: 'Get session messages',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Session messages',
      content: {
        'application/json': {
          schema: z.object({
            messages: z.array(MessageSchema),
            total: z.number(),
          }),
        },
      },
    },
    404: {
      description: 'Session not found',
      content: {
        'application/json': {
          schema: ErrorSchema,
        },
      },
    },
  },
})

sessionRoutes.openapi(getMessagesRoute, async (c) => {
  const { id } = c.req.valid('param')
  
  const session = await sessionRepo.findById(id)
  if (!session) {
    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Session not found',
        },
      },
      404
    )
  }
  
  const messages = await sessionRepo.getMessages(id)
  
  return c.json({
    messages,
    total: messages.length,
  })
})

// Delete session
const deleteRoute = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['Sessions'],
  summary: 'Delete a session',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    204: {
      description: 'Session deleted',
    },
    404: {
      description: 'Session not found',
      content: {
        'application/json': {
          schema: ErrorSchema,
        },
      },
    },
  },
})

sessionRoutes.openapi(deleteRoute, async (c) => {
  const { id } = c.req.valid('param')
  const deleted = await sessionRepo.delete(id)
  
  if (!deleted) {
    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Session not found',
        },
      },
      404
    )
  }
  
  return c.body(null, 204)
})

export { sessionRoutes }
