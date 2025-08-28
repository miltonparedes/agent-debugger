import { z } from 'zod'

// Common schemas
export const ErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
  }),
})

// Agent schemas
export const AgentProviderSchema = z.enum(['openai', 'anthropic', 'google', 'ollama', 'custom'])

export const AgentConfigSchema = z.object({
  apiKey: z.string().optional(),
  baseUrl: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().positive().optional(),
  topP: z.number().min(0).max(1).optional(),
  frequencyPenalty: z.number().min(-2).max(2).optional(),
  presencePenalty: z.number().min(-2).max(2).optional(),
  timeout: z.number().positive().default(30000),
  retries: z.number().nonnegative().default(3),
  systemPrompt: z.string().optional(),
})

export const CreateAgentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  provider: AgentProviderSchema,
  model: z.string().min(1).max(100),
  config: AgentConfigSchema,
})

export const UpdateAgentSchema = CreateAgentSchema.partial()

export const AgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  provider: AgentProviderSchema,
  model: z.string(),
  config: AgentConfigSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export const AgentListSchema = z.object({
  agents: z.array(AgentSchema),
  total: z.number(),
})

// Session schemas
export const CreateSessionSchema = z.object({
  agentId: z.string(),
  metadata: z.record(z.any()).optional(),
})

export const SessionSchema = z.object({
  id: z.string(),
  agentId: z.string(),
  metadata: z.record(z.any()).nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

// Message schemas
export const MessageRoleSchema = z.enum(['user', 'assistant', 'system', 'tool'])

export const MessageSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  role: MessageRoleSchema,
  content: z.string(),
  metadata: z.record(z.any()).nullable(),
  createdAt: z.string().datetime(),
})

// Chat schemas
export const ChatRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string(),
  stream: z.boolean().default(true),
})

export const ChatResponseSchema = z.object({
  message: MessageSchema,
  done: z.boolean(),
})

// Trace schemas
export const TraceTypeSchema = z.enum(['llm', 'tool', 'chain', 'retriever', 'custom'])

export const CreateTraceSchema = z.object({
  sessionId: z.string().optional(),
  parentId: z.string().optional(),
  name: z.string(),
  type: TraceTypeSchema,
  input: z.any().optional(),
  output: z.any().optional(),
  error: z.any().optional(),
  metadata: z.record(z.any()).optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional(),
  durationMs: z.number().positive().optional(),
})

export const TraceSchema = z.object({
  id: z.string(),
  sessionId: z.string().nullable(),
  parentId: z.string().nullable(),
  name: z.string(),
  type: TraceTypeSchema,
  input: z.any().nullable(),
  output: z.any().nullable(),
  error: z.any().nullable(),
  metadata: z.record(z.any()).nullable(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().nullable(),
  durationMs: z.number().nullable(),
  createdAt: z.string().datetime(),
})

export const TraceListSchema = z.object({
  traces: z.array(TraceSchema),
  total: z.number(),
})
