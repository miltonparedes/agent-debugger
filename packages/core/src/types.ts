import type { EventBus } from '@agentlab/shared'

// Hono app bindings
export interface AppBindings {
  Variables: {
    eventBus?: EventBus
  }
}
