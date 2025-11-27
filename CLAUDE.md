# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev          # Start development server with HMR
bun run build        # Type-check and build for production
bun run lint         # Run ESLint
bun run format       # Format code with Prettier
bun run format:check # Check formatting without writing
bun run deploy       # Build and deploy to Cloudflare Workers
bun run cf-typegen   # Generate Cloudflare Worker types
```

## Architecture

This is a React + Vite application deployed to Cloudflare Workers with a split frontend/backend architecture:

- **Frontend** (`src/`): React 19 app using Vite with HMR, configured via `tsconfig.app.json`
- **Backend** (`worker/`): Cloudflare Worker handling API routes, configured via `tsconfig.worker.json` and `wrangler.jsonc`

The Cloudflare Vite plugin (`@cloudflare/vite-plugin`) integrates both. The worker serves the SPA for all non-API routes (`not_found_handling: "single-page-application"`).

API routes are prefixed with `/api/` and handled by the worker's fetch handler.

## Code Style

- Uses Prettier with tabs, no semicolons, single quotes
- ESLint with TypeScript and React hooks rules
- Pre-commit hook runs lint-staged (formats and lints changed files)

## Commit rules

- Follow the Conventional Commits

## Docs

### Hono Web Framework

Texts for LLM: https://hono.dev/llms-full.txt
