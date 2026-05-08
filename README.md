# Collaborative Document Editor

Production-quality collaborative editor built with:
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres)
- Tiptap rich text editor

## Features
- Login with seeded users
- Create/edit/rename documents
- Rich text editing with autosave
- Upload `.txt` and `.md` files into new editable documents (max 1MB)
- Share document with another user by email
- Owned/shared document sidebar
- Responsive UI
- API validation with Zod
- Automated test with Vitest

## Architecture
- `src/domain`: core entities and constants
- `src/application`: business-use orchestration/services
- `src/lib`: infra adapters (Supabase clients, validators)
- `src/app`: UI routes, server actions, and API routes
- `src/components`: reusable UI/editor components

## Local Setup
1. Install dependencies:
   - `npm install`
2. Configure env:
   - copy `.env.example` to `.env.local`
   - set Supabase values
3. Apply DB schema:
   - run `supabase/schema.sql` in Supabase SQL editor
4. Seed login users:
   - `npm run seed:users`

Seeded credentials:
- `user1@example.com` / `password123`
- `user2@example.com` / `password123`

## Run
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Tests: `npm run test`
- Build: `npm run build`

## File Upload Behavior
- Uploading a `.txt` or `.md` file creates a new editable document.
- Supported file types: `.txt`, `.md`
- Max upload size: `1MB`

## Deployment (Vercel + Supabase)
1. Push this repo to GitHub.
2. In Vercel, click **New Project** and import the repo.
3. Configure environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy.
5. In Supabase SQL Editor, run `supabase/schema.sql`.
6. Seed users from a secure environment:
   - `npm run seed:users`

After deploy, reviewers can access the generated Vercel URL.

## Validation and Error Handling
- Zod validation is applied for:
  - Login payloads
  - Create/rename/share actions
  - Autosave API payload
  - Upload content/title constraints
- Runtime safeguards:
  - Missing Supabase config renders setup guidance screen
  - Share errors handle missing recipients and duplicate shares
  - Upload rejects unsupported extensions and oversized files
  - Access checks enforce owner/collaborator rules on reads/updates

## Automated Test
- `src/lib/validators.test.ts`
  - Verifies document title validation behavior.

## Architecture Note
I prioritized reliability of core workflows over feature breadth:
- **Clean layering** (`domain` -> `application` -> `lib` -> `app/components`) keeps business logic decoupled from UI and transport details.
- **Supabase Postgres + RLS** gives practical persistence and share authorization with minimal custom infra.
- **Tiptap JSON persistence** preserves formatting structure across autosave and reload without brittle HTML transforms.
- **Server actions + API route validation** keeps write paths centralized and strongly validated.
- **Incremental product UX** (owned/shared sidebar, document canvas, toolbar, upload import) demonstrates coherent end-to-end behavior.
