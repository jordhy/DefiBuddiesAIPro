# Base L2 DeFi Agent

## Overview
AI-powered DeFi assistant for the Base L2 blockchain. Features a dashboard showing protocol stats, a protocol explorer, and an AI chat agent specialized in Base DeFi topics.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui with wouter routing
- **Backend**: Express.js with PostgreSQL (Drizzle ORM)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 for chat)
- **Theme**: Base blue (#0052FF) dark-first design

## Key Pages
- `/` - Dashboard with TVL stats, top protocols, network info
- `/protocols` - Protocol explorer with search/filter
- `/chat` - AI Agent chat (create new or continue conversations)
- `/chat/:id` - Specific conversation

## Data Model
- `users` - Basic user table
- `conversations` - Chat conversations
- `messages` - Chat messages (user/assistant roles)
- `protocols` - DeFi protocols on Base (seeded with 10 real protocols)

## API Routes
- `GET /api/protocols` - List all protocols
- `GET /api/protocols/:id` - Get single protocol
- `GET /api/conversations` - List conversations
- `GET /api/conversations/:id` - Get conversation with messages
- `POST /api/conversations` - Create conversation
- `DELETE /api/conversations/:id` - Delete conversation
- `POST /api/conversations/:id/messages` - Send message (SSE streaming response)

## Running
- `npm run dev` starts Express + Vite on port 5000
- `npm run db:push` syncs database schema
