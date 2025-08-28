import type { MiddlewareHandler } from 'hono'
import { nanoid } from 'nanoid'

export const requestId = (): MiddlewareHandler => {
  return async (c, next) => {
    const requestId = c.req.header('X-Request-ID') || nanoid()
    c.set('requestId', requestId)
    c.header('X-Request-ID', requestId)
    await next()
  }
}
