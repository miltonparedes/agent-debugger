import { nanoid } from 'nanoid'
import { getDatabase } from '../db'
import type { z } from 'zod'
import type { AgentSchema, CreateAgentSchema, UpdateAgentSchema } from '../schemas'

export type Agent = z.infer<typeof AgentSchema>
export type CreateAgent = z.infer<typeof CreateAgentSchema>
export type UpdateAgent = z.infer<typeof UpdateAgentSchema>

export class AgentRepository {
  private get db() {
    return getDatabase()
  }

  async findAll(): Promise<Agent[]> {
    const stmt = this.db.prepare(`
      SELECT id, name, description, provider, model, config,
             created_at as createdAt, updated_at as updatedAt
      FROM agents
      ORDER BY created_at DESC
    `)
    
    const rows = stmt.all() as any[]
    return rows.map(row => ({
      ...row,
      config: JSON.parse(row.config),
      createdAt: new Date(row.createdAt).toISOString(),
      updatedAt: new Date(row.updatedAt).toISOString(),
    }))
  }

  async findById(id: string): Promise<Agent | null> {
    const stmt = this.db.prepare(`
      SELECT id, name, description, provider, model, config,
             created_at as createdAt, updated_at as updatedAt
      FROM agents
      WHERE id = ?
    `)
    
    const row = stmt.get(id) as any
    if (!row) return null
    
    return {
      ...row,
      config: JSON.parse(row.config),
      createdAt: new Date(row.createdAt).toISOString(),
      updatedAt: new Date(row.updatedAt).toISOString(),
    }
  }

  async create(data: CreateAgent): Promise<Agent> {
    const id = nanoid()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO agents (id, name, description, provider, model, config, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      id,
      data.name,
      data.description || null,
      data.provider,
      data.model,
      JSON.stringify(data.config),
      now,
      now
    )
    
    return this.findById(id) as Promise<Agent>
  }

  async update(id: string, data: UpdateAgent): Promise<Agent | null> {
    const existing = await this.findById(id)
    if (!existing) return null
    
    const updated = {
      ...existing,
      ...data,
      config: data.config ? { ...existing.config, ...data.config } : existing.config,
      updatedAt: new Date().toISOString(),
    }
    
    const stmt = this.db.prepare(`
      UPDATE agents
      SET name = ?, description = ?, provider = ?, model = ?, config = ?, updated_at = ?
      WHERE id = ?
    `)
    
    stmt.run(
      updated.name,
      updated.description,
      updated.provider,
      updated.model,
      JSON.stringify(updated.config),
      updated.updatedAt,
      id
    )
    
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM agents WHERE id = ?')
    const result = stmt.run(id)
    return (result as any).changes > 0
  }

  async count(): Promise<number> {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM agents')
    const result = stmt.get() as any
    return result.count
  }
}
