import type { EventBus } from '@agentlab/shared'
import { app } from './server.js'
import { logger } from './utils/logger.js'
import { initDatabase } from './db/index.js'
import { config } from './config.js'

export interface BackendOptions {
  eventBus: EventBus
}

export interface BackendInstance {
  start: () => Promise<void>
  stop?: () => Promise<void>
}

export async function createBackend(options: BackendOptions): Promise<BackendInstance> {
  const { eventBus } = options

  // Initialize database
  await initDatabase()
  logger.info('Database initialized')

  // Inject EventBus into all requests via middleware
  app.use('*', async (c, next) => {
    c.set('eventBus', eventBus)
    await next()
  })

  const port = config.PORT
  const hostname = config.HOSTNAME

  let server: any

  return {
    async start() {
      logger.info(`🚀 AgentDev server starting at http://${hostname}:${port}`)
      logger.info(`📚 API documentation available at http://${hostname}:${port}/doc`)

      // Start the server
      server = Bun.serve({
        port,
        hostname,
        fetch: app.fetch,
      })

      // Emit system event
      eventBus.emit('system.connected', {
        timestamp: new Date().toISOString(),
      })

      logger.info('✓ Backend server started')
    },

    async stop() {
      if (server) {
        server.stop()
        logger.info('✓ Backend server stopped')
      }
    },
  }
}
