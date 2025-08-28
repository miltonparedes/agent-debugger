// Event type definitions for AgentLab internal EventBus

export interface EventEnvelope<T = any> {
  id: string
  type: EventType
  timestamp: string
  sessionId?: string
  agentId?: string
  data: T
}

// System Events
export enum SystemEventType {
  HEARTBEAT = 'system.heartbeat',
  ERROR = 'system.error',
  CONNECTED = 'system.connected',
  RECONNECTED = 'system.reconnected',
}

// Session Events
export enum SessionEventType {
  STARTED = 'session.started',
  ENDED = 'session.ended',
  ERROR = 'session.error',
}

// Trace Events
export enum TraceEventType {
  SPAN_STARTED = 'trace.span_started',
  SPAN_FINISHED = 'trace.span_finished',
  SPAN_ERROR = 'trace.span_error',
}

// Chat Events
export enum ChatEventType {
  MESSAGE_APPENDED = 'chat.message_appended',
  MESSAGE_STREAMING = 'chat.message_streaming',
  MESSAGE_COMPLETED = 'chat.message_completed',
}

// Proxy Events
export enum ProxyEventType {
  REQUEST = 'proxy.request',
  RESPONSE = 'proxy.response',
  STREAM_CHUNK = 'proxy.stream_chunk',
}

// Metrics Events
export enum MetricsEventType {
  UPDATE = 'metrics.update',
}

// Agent Events
export enum AgentEventType {
  CREATED = 'agent.created',
  UPDATED = 'agent.updated',
  DELETED = 'agent.deleted',
}

export type EventType =
  | SystemEventType
  | SessionEventType
  | TraceEventType
  | ChatEventType
  | ProxyEventType
  | MetricsEventType
  | AgentEventType

// Event payload types
export interface SystemEventData {
  [SystemEventType.HEARTBEAT]: {
    serverTime: string
    uptime: number
  }
  [SystemEventType.ERROR]: {
    code: string
    message: string
    recoverable: boolean
    context?: any
  }
  [SystemEventType.CONNECTED]: {
    timestamp: string
  }
  [SystemEventType.RECONNECTED]: {
    timestamp: string
    downtime: number
  }
}

export interface SessionEventData {
  [SessionEventType.STARTED]: {
    sessionId: string
    agentId: string
    agentName: string
    protocol: string
  }
  [SessionEventType.ENDED]: {
    sessionId: string
    duration: number
  }
  [SessionEventType.ERROR]: {
    sessionId: string
    error: string
  }
}

export interface ChatEventData {
  [ChatEventType.MESSAGE_APPENDED]: {
    messageId: string
    role: 'user' | 'assistant' | 'system'
    content: any
    isStreaming: boolean
  }
  [ChatEventType.MESSAGE_STREAMING]: {
    messageId: string
    delta: string
    index: number
  }
  [ChatEventType.MESSAGE_COMPLETED]: {
    messageId: string
    content: any
    usage?: {
      promptTokens: number
      completionTokens: number
    }
  }
}

export interface TraceEventData {
  [TraceEventType.SPAN_STARTED]: {
    spanId: string
    traceId: string
    parentId?: string
    name: string
    attributes?: Record<string, any>
  }
  [TraceEventType.SPAN_FINISHED]: {
    spanId: string
    duration: number
    status: 'ok' | 'error'
  }
  [TraceEventType.SPAN_ERROR]: {
    spanId: string
    error: string
  }
}

export interface ProxyEventData {
  [ProxyEventType.REQUEST]: {
    requestId: string
    endpoint: string
    method: string
    provider: string
    model?: string
    stream?: boolean
  }
  [ProxyEventType.RESPONSE]: {
    requestId: string
    status: number
    latency: number
    usage?: {
      promptTokens: number
      completionTokens: number
    }
  }
  [ProxyEventType.STREAM_CHUNK]: {
    requestId: string
    chunk: string
    index: number
  }
}

export interface MetricsEventData {
  [MetricsEventType.UPDATE]: {
    period: string
    requests: number
    avgLatencyMs: number
    tokenCount: number
    costUsd: number
  }
}

export interface AgentEventData {
  [AgentEventType.CREATED]: {
    agentId: string
    name: string
    protocol: string
  }
  [AgentEventType.UPDATED]: {
    agentId: string
    changes: string[]
  }
  [AgentEventType.DELETED]: {
    agentId: string
    name: string
  }
}

// Combined event data mapping
export type EventData = SystemEventData &
  SessionEventData &
  ChatEventData &
  TraceEventData &
  ProxyEventData &
  MetricsEventData &
  AgentEventData

// Utility type to get event data for a specific event type
export type GetEventData<T extends EventType> = T extends keyof EventData ? EventData[T] : never

// Event listener type
export type EventListener<T extends EventType> = (envelope: EventEnvelope<EventData[T]>) => void
