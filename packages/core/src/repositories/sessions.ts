import { nanoid } from 'nanoid'
import { getDatabase } from '../db'
import type { z } from 'zod'
import type { SessionSchema, CreateSessionSchema, MessageSchema } from '../schemas'

export type Session = z.infer<typeof SessionSchema>
export type CreateSession = z.infer<typeof CreateSessionSchema>
export type Message = z.infer<typeof MessageSchema>

export class SessionRepository {
  private get db() {
    return getDatabase()
  }

  async findById(id: string): Promise<Session | null> {
    const stmt = this.db.prepare(`
      SELECT id, agent_id as agentId, metadata,
             created_at as createdAt, updated_at as updatedAt
      FROM sessions
      WHERE id = ?
    `)
    
    const row = stmt.get(id) as any
    if (!row) return null
    
    return {
      ...row,
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
      createdAt: new Date(row.createdAt).toISOString(),
      updatedAt: new Date(row.updatedAt).toISOString(),
    }
  }

  async findByAgent(agentId: string): Promise<Session[]> {
    const stmt = this.db.prepare(`
      SELECT id, agent_id as agentId, metadata,
             created_at as createdAt, updated_at as updatedAt
      FROM sessions
      WHERE agent_id = ?
      ORDER BY created_at DESC
    `)
    
    const rows = stmt.all(agentId) as any[]
    return rows.map(row => ({
      ...row,
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
      createdAt: new Date(row.createdAt).toISOString(),
      updatedAt: new Date(row.updatedAt).toISOString(),
    }))
  }

  async create(data: CreateSession): Promise<Session> {
    const id = nanoid()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, agent_id, metadata, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      id,
      data.agentId,
      data.metadata ? JSON.stringify(data.metadata) : null,
      now,
      now
    )
    
    return this.findById(id) as Promise<Session>
  }

  async delete(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM sessions WHERE id = ?')
    const result = stmt.run(id)
    return (result as any).changes > 0
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    const stmt = this.db.prepare(`
      SELECT id, session_id as sessionId, role, content, metadata,
             created_at as createdAt
      FROM messages
      WHERE session_id = ?
      ORDER BY created_at ASC
    `)
    
    const rows = stmt.all(sessionId) as any[]
    return rows.map(row => ({
      ...row,
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
      createdAt: new Date(row.createdAt).toISOString(),
    }))
  }

  async addMessage(sessionId: string, role: string, content: string, metadata?: any): Promise<Message> {
    const id = nanoid()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO messages (id, session_id, role, content, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      id,
      sessionId,
      role,
      content,
      metadata ? JSON.stringify(metadata) : null,
      now
    )
    
    // Update session's updated_at
    const updateStmt = this.db.prepare(`
      UPDATE sessions SET updated_at = ? WHERE id = ?
    `)
    updateStmt.run(now, sessionId)
    
    return {
      id,
      sessionId,
      role: role as any,
      content,
      metadata,
      createdAt: now,
    }
  }
}
