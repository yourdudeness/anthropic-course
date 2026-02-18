# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is a full-stack Next.js 15 app that lets users generate React components via a chat interface powered by Claude. It features a three-panel layout: chat, live preview, and Monaco code editor.

## Commands

All commands are run from the `uigen/` subdirectory.

```bash
# Install, generate Prisma client, and run migrations
npm run setup

# Development server (with Turbopack)
npm run dev

# Build for production
npm run build

# Run all tests
npm test

# Run a single test file
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx

# Lint
npm run lint

# Reset database
npm run db:reset
```

## Environment

- Copy `.env.example` to `.env` and add `ANTHROPIC_API_KEY`. The app runs without it by falling back to a mock AI provider that returns static code.

## Architecture

### Key Data Flow

1. User sends a message → `ChatContext` (`src/lib/contexts/chat-context.tsx`) → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. The API route streams a response from Claude Haiku 4.5 via Vercel AI SDK
3. Claude calls tools (`str_replace_editor`, `file_manager`) to modify the virtual file system
4. After the response, the updated file system and messages are auto-saved to SQLite via Prisma
5. `FileSystemContext` updates trigger a re-render of the Monaco editor and live preview

### Virtual File System

`src/lib/file-system.ts` — The `VirtualFileSystem` class manages all project files in-memory (no disk I/O). Files are serialized to JSON for database persistence. `/App.jsx` is always the entry point for the live preview.

### AI Tools

Defined in `src/lib/tools/`:
- `str_replace_editor` (`str-replace.ts`) — Replaces text in files or creates new ones
- `file_manager` (`file-manager.ts`) — Renames or deletes files

The system prompt in `src/lib/prompts/generation.tsx` instructs Claude to use Tailwind CSS (no inline styles), the `@/` import alias, and always emit a valid `/App.jsx`.

### State Management

React Context (no external state library):
- `ChatContext` — chat messages, `useChat` hook from Vercel AI SDK, AI response streaming
- `FileSystemContext` — virtual file system state and operations

### Authentication

JWT-based sessions via `jose` (`src/lib/auth.ts`). Middleware at `src/middleware.ts` protects routes. Passwords hashed with `bcrypt`.

### Database

Prisma with SQLite. The schema is defined in `prisma/schema.prisma` — reference it whenever you need to understand the structure of data stored in the database:
- `User` — email, hashed password
- `Project` — name, JSON messages array, JSON-serialized file system, optional userId (null = anonymous)

## Code Style

Use comments sparingly. Only comment complex code.

### Path Aliases

`@/*` maps to `src/*` — configured in `tsconfig.json` and mirrored in `vitest.config.mts`.

### Tech Stack

- **Framework**: Next.js 15 App Router + React 19
- **AI**: Vercel AI SDK + `@ai-sdk/anthropic` (Claude Haiku 4.5 with prompt caching)
- **UI**: shadcn/ui (Radix UI + Tailwind CSS v4)
- **Editor**: Monaco Editor
- **ORM**: Prisma 6 (SQLite)
- **Testing**: Vitest + React Testing Library (jsdom)
- **Runtime JSX compilation**: `@babel/standalone` (used in the live preview)
