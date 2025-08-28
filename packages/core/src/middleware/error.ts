import type { ErrorHandler } from 'hono'
import { logger } from '../utils/logger'

export const errorHandler: ErrorHandler = (err, c) => {
  logger.error({ err, path: c.req.path }, 'Request error')

  // Handle validation errors
  if (err.name === 'ZodError') {
    return c.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request parameters',
          details: err,
        },
      },
      400
    )
  }

  // Handle generic errors
  const status = 'status' in err && typeof err.status === 'number' ? err.status : 500
  const message = err.message || 'Internal server error'

  return c.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message,
      },
    },
    status
  )
}
