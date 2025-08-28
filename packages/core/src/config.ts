import { z } from 'zod'

const configSchema = z.object({
  // Server
  PORT: z.coerce.number().default(3000),
  HOSTNAME: z.string().default('127.0.0.1'),

  // Database
  DATABASE_PATH: z.string().default('./data/agentlab.db'),

  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOG_PRETTY: z.coerce.boolean().default(true),

  // Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Security
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000'),

  // SSE
  SSE_HEARTBEAT_INTERVAL: z.coerce.number().default(15000), // 15 seconds
  SSE_MAX_BUFFER_SIZE: z.coerce.number().default(500),

  // Proxy
  PROXY_TIMEOUT: z.coerce.number().default(30000), // 30 seconds

  // Sessions
  SESSION_TIMEOUT: z.coerce.number().default(3600000), // 1 hour
})

export type Config = z.infer<typeof configSchema>

// Parse and validate environment variables
export const config = configSchema.parse({
  PORT: process.env.PORT,
  HOSTNAME: process.env.HOSTNAME,
  DATABASE_PATH: process.env.DATABASE_PATH,
  LOG_LEVEL: process.env.LOG_LEVEL,
  LOG_PRETTY: process.env.LOG_PRETTY,
  NODE_ENV: process.env.NODE_ENV,
  CORS_ORIGINS: process.env.CORS_ORIGINS,
  SSE_HEARTBEAT_INTERVAL: process.env.SSE_HEARTBEAT_INTERVAL,
  SSE_MAX_BUFFER_SIZE: process.env.SSE_MAX_BUFFER_SIZE,
  PROXY_TIMEOUT: process.env.PROXY_TIMEOUT,
  SESSION_TIMEOUT: process.env.SESSION_TIMEOUT,
})

export const isDevelopment = config.NODE_ENV === 'development'
export const isProduction = config.NODE_ENV === 'production'
export const isTest = config.NODE_ENV === 'test'
