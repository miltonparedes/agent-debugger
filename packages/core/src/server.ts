import { OpenAPIHono } from '@hono/zod-openapi'
import { cors } from 'hono/cors'
import { compress } from 'hono/compress'
import { logger as honoLogger } from 'hono/logger'
import { prettyJSON } from 'hono/pretty-json'
import { systemRoutes } from './api/system'
import { agentRoutes } from './api/agents'
import { sessionRoutes } from './api/sessions'
// TODO: Import other routes when implemented
// import { traceRoutes } from './api/traces'
// import { chatRoutes } from './api/chat'
// import { eventsRoute } from './api/events'
import { errorHandler } from './middleware/error'
import { requestId } from './middleware/requestId'
import type { AppBindings } from './types'

// Create the main Hono app with OpenAPI support
export const app = new OpenAPIHono<AppBindings>({
  defaultHook: (result, c) => {
    if (!result.success) {
      return c.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request parameters',
            details: result.error.flatten(),
          },
        },
        400
      )
    }
  },
})

// Global middleware
app.use('*', requestId())
app.use('*', honoLogger())
app.use('*', compress())
app.use('*', prettyJSON())

// CORS - restricted to localhost only
app.use(
  '*',
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'X-Request-ID'],
  })
)

// Mount routes
app.route('/api', systemRoutes)
app.route('/api/agents', agentRoutes)
app.route('/api/sessions', sessionRoutes)
// TODO: Mount other routes when implemented
// app.route('/api/traces', traceRoutes)
// app.route('/api/chat', chatRoutes)
// app.route('/api/events', eventsRoute)

// OpenAPI documentation
app.doc('/doc', {
  openapi: '3.1.0',
  info: {
    title: 'AgentLab API',
    version: '0.1.0',
    description: 'API for AgentLab - Development toolkit for LLM-based agents',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'System', description: 'System health and metadata' },
    { name: 'Agents', description: 'Agent management' },
    { name: 'Sessions', description: 'Chat session lifecycle' },
    { name: 'Traces', description: 'Distributed trace collection' },
    { name: 'Chat', description: 'Interactive chat operations' },
    { name: 'Events', description: 'Server-Sent Events' },
  ],
})

// Serve OpenAPI UI
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>AgentLab API</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .container {
            text-align: center;
            color: white;
            padding: 2rem;
          }
          h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
          }
          p {
            font-size: 1.2rem;
            margin-bottom: 2rem;
            opacity: 0.9;
          }
          .links {
            display: flex;
            gap: 1rem;
            justify-content: center;
          }
          a {
            padding: 0.75rem 1.5rem;
            background: rgba(255,255,255,0.2);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            backdrop-filter: blur(10px);
            transition: all 0.3s;
            border: 1px solid rgba(255,255,255,0.3);
          }
          a:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          }
          .status {
            margin-top: 3rem;
            padding: 1rem;
            background: rgba(0,255,0,0.2);
            border-radius: 8px;
            border: 1px solid rgba(0,255,0,0.3);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🤖 AgentLab</h1>
          <p>Development toolkit for LLM-based agents</p>
          <div class="links">
            <a href="/doc">📚 API Documentation</a>
            <a href="/api/health">❤️ Health Check</a>
          </div>
          <div class="status">
            ✅ Server is running
          </div>
        </div>
      </body>
    </html>
  `)
})

// Error handler
app.onError(errorHandler)

// 404 handler
app.notFound((c) => {
  return c.json(
    {
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found',
      },
    },
    404
  )
})
