import { Database } from 'bun:sqlite'
import { createLogger } from '../utils/logger'
import { readdir, readFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const logger = createLogger('migrate')

interface Migration {
  version: string
  checksum: string
  sql: string
}

export async function runMigrations(db: Database): Promise<void> {
  // Create migrations table if it doesn't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      checksum TEXT NOT NULL
    )
  `)

  // Get applied migrations
  const appliedMigrations = new Set(
    db
      .prepare('SELECT version FROM schema_migrations')
      .all()
      .map((row: any) => row.version)
  )

  // Load migration files
  const migrationsDir = path.join(import.meta.dir, '../../migrations')
  let migrations: Migration[] = []

  try {
    const files = await readdir(migrationsDir)
    const sqlFiles = files.filter((f) => f.endsWith('.sql')).sort()

    for (const file of sqlFiles) {
      const filePath = path.join(migrationsDir, file)
      const sql = await readFile(filePath, 'utf-8')
      const version = file.replace('.sql', '')
      const checksum = crypto.createHash('sha256').update(sql).digest('hex')

      migrations.push({ version, checksum, sql })
    }
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      logger.info('No migrations directory found, creating initial schema')
      // Run initial schema
      await runInitialSchema(db)
      return
    }
    throw error
  }

  // Apply pending migrations
  for (const migration of migrations) {
    if (!appliedMigrations.has(migration.version)) {
      logger.info(`Applying migration: ${migration.version}`)

      db.transaction(() => {
        db.exec(migration.sql)
        db.prepare('INSERT INTO schema_migrations (version, checksum) VALUES (?, ?)').run(
          migration.version,
          migration.checksum
        )
      })()

      logger.info(`Migration ${migration.version} applied successfully`)
    }
  }

  logger.info('All migrations completed')
}

async function runInitialSchema(db: Database): Promise<void> {
  const initialSchema = `
    -- AgentLab Database Schema
    -- Version: 1.0.0

    -- Agents table
    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      config TEXT NOT NULL DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_agents_provider ON agents(provider);
    CREATE INDEX IF NOT EXISTS idx_agents_created_at ON agents(created_at);

    -- Sessions table
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_agent_id ON sessions(agent_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at);

    -- Messages table
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
      content TEXT NOT NULL,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
    CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);

    -- Traces table
    CREATE TABLE IF NOT EXISTS traces (
      id TEXT PRIMARY KEY,
      session_id TEXT,
      parent_id TEXT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      input TEXT,
      output TEXT,
      error TEXT,
      metadata TEXT,
      start_time DATETIME NOT NULL,
      end_time DATETIME,
      duration_ms INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES traces(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_traces_session_id ON traces(session_id);
    CREATE INDEX IF NOT EXISTS idx_traces_parent_id ON traces(parent_id);
    CREATE INDEX IF NOT EXISTS idx_traces_start_time ON traces(start_time);

    -- Record initial schema
    INSERT OR IGNORE INTO schema_migrations (version, checksum)
    VALUES ('001_initial_schema', 'initial');
  `

  db.exec(initialSchema)
  logger.info('Initial schema created')
}
