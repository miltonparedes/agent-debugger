import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import type { AppBindings } from '../types'
import { AgentRepository } from '../repositories/agents'
import { 
  AgentSchema, 
  AgentListSchema, 
  CreateAgentSchema, 
  UpdateAgentSchema,
  ErrorSchema 
} from '../schemas'

const agentRoutes = new OpenAPIHono<AppBindings>()
const repository = new AgentRepository()

// List agents
const listRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Agents'],
  summary: 'List all agents',
  responses: {
    200: {
      description: 'List of agents',
      content: {
        'application/json': {
          schema: AgentListSchema,
        },
      },
    },
  },
})

agentRoutes.openapi(listRoute, async (c) => {
  const agents = await repository.findAll()
  const total = await repository.count()
  
  return c.json({
    agents,
    total,
  })
})

// Get agent by ID
const getRoute = createRoute({
  method: 'get',
  path: '/{id}',
  tags: ['Agents'],
  summary: 'Get agent by ID',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Agent details',
      content: {
        'application/json': {
          schema: AgentSchema,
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

agentRoutes.openapi(getRoute, async (c) => {
  const { id } = c.req.valid('param')
  const agent = await repository.findById(id)
  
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
  
  return c.json(agent)
})

// Create agent
const createAgentRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Agents'],
  summary: 'Create a new agent',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateAgentSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Agent created',
      content: {
        'application/json': {
          schema: AgentSchema,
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
  },
})

agentRoutes.openapi(createAgentRoute, async (c) => {
  const data = c.req.valid('json')
  const agent = await repository.create(data)
  
  return c.json(agent, 201)
})

// Update agent
const updateRoute = createRoute({
  method: 'patch',
  path: '/{id}',
  tags: ['Agents'],
  summary: 'Update an agent',
  request: {
    params: z.object({
      id: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateAgentSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Agent updated',
      content: {
        'application/json': {
          schema: AgentSchema,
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

agentRoutes.openapi(updateRoute, async (c) => {
  const { id } = c.req.valid('param')
  const data = c.req.valid('json')
  const agent = await repository.update(id, data)
  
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
  
  return c.json(agent)
})

// Delete agent
const deleteRoute = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['Agents'],
  summary: 'Delete an agent',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    204: {
      description: 'Agent deleted',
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

agentRoutes.openapi(deleteRoute, async (c) => {
  const { id } = c.req.valid('param')
  const deleted = await repository.delete(id)
  
  if (!deleted) {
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
  
  return c.body(null, 204)
})

export { agentRoutes }
