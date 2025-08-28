import pino from 'pino'
import { config, isDevelopment } from '../config'

const options: pino.LoggerOptions = {
  level: config.LOG_LEVEL,
  timestamp: pino.stdTimeFunctions.isoTime,
}

// Pretty print in development
if (isDevelopment && config.LOG_PRETTY) {
  options.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      ignore: 'pid,hostname',
      translateTime: 'HH:MM:ss.l',
    },
  }
}

export const logger = pino(options)

// Create child loggers for different modules
export const createLogger = (name: string) => logger.child({ module: name })
