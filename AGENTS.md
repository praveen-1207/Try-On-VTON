# Agent Instructions

## Scope

This repository contains the TryIt virtual try-on platform. Keep changes separated across `frontend/`, `backend/`, `migrations/`, and `docs/`.

## Working rules

1. Read existing feature code before editing.
2. Prefer existing patterns and domain types in `frontend/types.ts`.
3. Keep server-only secrets outside client components.
4. Use `@/` imports for frontend code.
5. Use Supabase server clients for server-rendered routes and service data; use browser clients only for client-auth flows.
6. Protect tenant data with authentication checks and database row-level security.
7. Never commit `.env` files or credentials.
8. Add or update focused tests with behavior changes.
9. Run `npm run typecheck` and `npm run build` after source changes.

## Frontend

- Routes belong in `frontend/app/`.
- Route-specific components belong beside the route or under the matching feature folder.
- Shared UI belongs in `frontend/components/ui/`.
- Shared non-UI components belong in `frontend/components/shared/`.

## Backend

- Database schema changes belong in `migrations/`.
- Supabase Edge Functions belong in `backend/functions/`.
- Do not store service-role credentials in frontend code.
