# Architecture Note

## What I prioritized
- Reliable end-to-end document workflows (create, edit, autosave, reopen, share).
- Clear separation of concerns for maintainability.
- Practical security with lightweight access control.

## System shape
- `src/domain`: core document model and shared types.
- `src/application`: business orchestration (owned/shared document retrieval, creation flow).
- `src/lib`: infrastructure adapters (Supabase clients, env guards, validation schemas).
- `src/app`: routes, server actions, and API endpoints.
- `src/components`: UI primitives and Tiptap editor.

## Data and persistence choices
- Supabase Postgres is the persistence layer.
- Rich-text content is stored as Tiptap JSON (`jsonb`) so formatting/structure survives reloads.
- Sharing uses `document_shares` and ownership uses `documents.owner_id`.
- RLS policies enforce owner/collaborator visibility and update rights.

## Request flow
- Mutations use server actions where possible (create, rename, share, upload).
- Autosave uses a dedicated API route with payload validation.
- Validation uses Zod to reject malformed input early.

## Trade-offs and deprioritized scope
- Chosen: fast, robust collaboration basics over deep feature breadth.
- Deprioritized: live co-presence, version history, granular role matrix, and full Google Docs parity.
- Included one focused automated test for validation behavior; broader integration/e2e testing is a next step.
