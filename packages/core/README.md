# AgentLab Backend

Backend API server for AgentLab - a local development toolkit for LLM-based agents.

## Features

- 🚀 Fast server built with Bun and Hono
- 📦 SQLite database with automatic migrations
- 📚 OpenAPI documentation auto-generated
- 📊 Structured logging with Pino
- 🌐 Server-Sent Events for real-time updates
- 🔒 Secure by default - localhost only

## Getting Started

### Install dependencies
```bash
bun install
```

### Run the server
```bash
# Development mode with hot reload
bun run dev

# Production mode
bun run start
```

The server will start at `http://127.0.0.1:3000`

## Configuration

Configuration is done via environment variables. Create a `.env` file:

```bash
# Server
PORT=3000              # API port (default: 3000)
HOSTNAME=127.0.0.1     # Only localhost for security

# Database
DATABASE_PATH=./data/agentlab.db

# Logging
LOG_LEVEL=info         # debug, info, warn, error
LOG_PRETTY=true        # Pretty print logs in development
```

## API Endpoints

### System
- `GET /` - Welcome page
- `GET /doc` - OpenAPI documentation
- `GET /api/health` - Health check
- `GET /api/version` - Version info

### Agents (TODO)
- `GET /api/agents` - List agents
- `POST /api/agents` - Create agent
- `GET /api/agents/:id` - Get agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### Sessions (TODO)
- `POST /api/sessions` - Create session
- `GET /api/sessions/:id` - Get session
- `DELETE /api/sessions/:id` - End session

### Chat (TODO)
- `POST /api/chat` - Send message
- `GET /api/events` - Server-Sent Events stream

### Traces (TODO)
- `POST /api/traces` - Submit trace
- `GET /api/traces` - Query traces

## Database

The backend uses SQLite with the following tables:
- `agents` - Agent configurations
- `sessions` - Chat sessions
- `messages` - Chat messages
- `traces` - Execution traces
- `migrations` - Applied database migrations

Database migrations run automatically on startup.

## Development

### Project Structure
```
src/
├── api/          # API route handlers
├── db/           # Database and migrations
├── middleware/   # Express middleware
├── utils/        # Utility functions
├── config.ts     # Configuration
├── server.ts     # Hono app setup
├── index.ts      # Entry point
└── types.ts      # TypeScript types
```

### Testing
```bash
bun test
```

### Type Checking
```bash
bun run typecheck
```

## Security

- **Localhost only** - Server binds to `127.0.0.1`
- **CORS restricted** - Only accepts requests from localhost
- **No external access** - Cannot be accessed from network
- **Local files** - Database stored locally

> ⚠️ This is designed for **local development only**. The TUI and backend run as a single integrated application on your machine.
