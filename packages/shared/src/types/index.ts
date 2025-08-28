// Shared type definitions for AgentLab

// Core domain types
export interface Agent {
  id: string
  name: string
  description?: string
  protocol: 'msp' | 'agent2agent' | 'custom'
  config: ProtocolConfig
  token: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Session {
  id: string
  agentId: string
  name?: string
  isActive: boolean
  lastActivity: string
  messageCount: number
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  parts: MessagePart[]
  meta?: MessageMeta
  timestamp: string
}

export type MessagePart = TextPart | FilePart | ToolPart

export interface TextPart {
  type: 'text'
  text: string
}

export interface FilePart {
  type: 'file'
  path?: string
  bytes?: Uint8Array
  uri?: string
  mime: string
  name?: string
}

export interface ToolPart {
  type: 'tool'
  name: string
  args: Record<string, any>
  result?: any
  toolCallId?: string
}

export interface MessageMeta {
  model?: string
  temperature?: number
  maxTokens?: number
  stopSequences?: string[]
  [key: string]: any
}

// Trace types
export interface Span {
  id: string
  traceId: string
  parentId?: string
  name: string
  startTime: string
  endTime?: string
  duration?: number
  status: 'pending' | 'ok' | 'error'
  attributes: Record<string, any>
  events: SpanEvent[]
}

export interface SpanEvent {
  timestamp: string
  name: string
  attributes?: Record<string, any>
}

export interface Trace {
  id: string
  sessionId?: string
  startTime: string
  endTime?: string
  duration?: number
  spans: Span[]
}

// Protocol configuration types
export interface ProtocolConfig {
  protocol: 'msp' | 'agent2agent' | 'custom'
  endpoint: string
  sendHistory: 'continuous' | 'single' | 'none'
  systemPrompt?: string
  headers?: Record<string, string>
  queryParams?: Record<string, string>
  maxRetries?: number
  timeout?: number
  [key: string]: any
}

export interface MSPConfig extends ProtocolConfig {
  protocol: 'msp'
  sessionId?: string
  modelId: string
  temperature?: number
  maxTokens?: number
  streamingEnabled?: boolean
}

export interface Agent2AgentConfig extends ProtocolConfig {
  protocol: 'agent2agent'
  agentId: string
  recipientId: string
  routingHints?: string[]
  priority?: 'low' | 'normal' | 'high'
}

export interface CustomConfig extends ProtocolConfig {
  protocol: 'custom'
  method?: 'GET' | 'POST' | 'PUT'
  requestTemplate?: string
  responseParser?: 'json' | 'text' | 'stream'
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Streaming message types
export interface PartialMessage {
  messageId: string
  role?: 'assistant' | 'tool'
  delta?: string
  toolCalls?: ToolCall[]
  isComplete: boolean
  error?: Error
}

export interface ToolCall {
  id: string
  name: string
  args: Record<string, any>
}

// Configuration types
export interface AppConfig {
  server: {
    port: number
    hostname: string
  }
  database: {
    path: string
  }
  proxy: {
    enabled: boolean
    port?: number
  }
  tui: {
    theme: 'dark' | 'light'
    keybindings: 'vim' | 'default'
  }
}

// Error types
export class AgentLabError extends Error {
  constructor(
    public code: string,
    message: string,
    public recoverable: boolean = false,
    public details?: any
  ) {
    super(message)
    this.name = 'AgentLabError'
  }
}

export class ProtocolError extends AgentLabError {
  constructor(code: string, message: string, recoverable: boolean = false, details?: any) {
    super(code, message, recoverable, details)
    this.name = 'ProtocolError'
  }
}

// UI State types (for TUI components)
export interface TUIState {
  activeTab: 'chat' | 'traces' | 'interceptor' | 'config'
  selectedAgent?: Agent
  selectedSession?: Session
  sidebarVisible: boolean
  statusBarVisible: boolean
}

export interface ChatViewState {
  messages: Message[]
  isStreaming: boolean
  streamingMessageId?: string
  inputText: string
}

export interface TracesViewState {
  traces: Trace[]
  selectedTrace?: Trace
  filterText: string
  timeRange: {
    start?: string
    end?: string
  }
}

export interface InterceptorViewState {
  requests: ProxyRequest[]
  selectedRequest?: ProxyRequest
  filterEnabled: boolean
}

export interface ProxyRequest {
  id: string
  timestamp: string
  method: string
  url: string
  headers: Record<string, string>
  body?: any
  response?: {
    status: number
    headers: Record<string, string>
    body?: any
    duration: number
  }
  agentId?: string
}
