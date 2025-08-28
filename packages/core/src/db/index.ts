import { Database } from 'bun:sqlite'
import { config } from '../config'
import { createLogger } from '../utils/logger'
import { runMigrations } from './migrate'
import path from 'path'
import { mkdir } from 'fs/promises'

const logger = createLogger('db')

let db: Database | null = null

export async function initDatabase(): Promise<Database> {
  if (db) return db

  try {
    // Ensure data directory exists
    const dbDir = path.dirname(config.DATABASE_PATH)
    await mkdir(dbDir, { recursive: true })

    // Open database connection
    db = new Database(config.DATABASE_PATH, { create: true })
    
    // Enable foreign keys and WAL mode
    db.exec('PRAGMA foreign_keys = ON')
    db.exec('PRAGMA journal_mode = WAL')
    
    logger.info(`Database opened at ${config.DATABASE_PATH}`)

    // Run migrations
    await runMigrations(db)

    return db
  } catch (error) {
    logger.error('Failed to initialize database:', error)
    throw error
  }
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
    logger.info('Database connection closed')
  }
}

// Helper function to run queries with error handling
export function query<T = unknown>(sql: string, params: any[] = []): T[] {
  const database = getDatabase()
  try {
    const stmt = database.prepare(sql)
    return stmt.all(...params) as T[]
  } catch (error) {
    logger.error('Query failed:', { sql, params, error })
    throw error
  }
}

export function queryOne<T = unknown>(sql: string, params: any[] = []): T | null {
  const database = getDatabase()
  try {
    const stmt = database.prepare(sql)
    return stmt.get(...params) as T | null
  } catch (error) {
    logger.error('Query failed:', { sql, params, error })
    throw error
  }
}

export function execute(sql: string, params: any[] = []): void {
  const database = getDatabase()
  try {
    const stmt = database.prepare(sql)
    stmt.run(...params)
  } catch (error) {
    logger.error('Execute failed:', { sql, params, error })
    throw error
  }
}

// Transaction helper
export function transaction<T>(fn: (db: Database) => T): T {
  const database = getDatabase()
  return database.transaction(fn)(database)
}
