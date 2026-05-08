# Submission Contents

## Application
- Next.js App Router application with TypeScript and Tailwind CSS.
- Supabase-backed authentication, persistence, and sharing.
- Tiptap-based rich text editor with autosave.

## Implemented Features
- Login with seeded users.
- Create new document.
- Rename document.
- Edit document content in browser.
- Autosave document content and reopen persisted documents.
- Rich text formatting:
  - Bold
  - Italic
  - Underline
  - Headings
  - Bulleted lists
  - Numbered lists
- Upload `.txt` and `.md` files into new editable documents.
- Share document with another user by email.
- Distinct owned/shared document lists in sidebar.
- Responsive UI.
- Basic API/action validation and error handling.

## Data Model and Persistence
- `supabase/schema.sql` with:
  - `public.profiles`
  - `public.documents`
  - `public.document_shares`
  - Triggers for profile sync and `updated_at`.
  - RLS enabled with owner/collaborator policies.

## Seed and Environment Setup
- `.env.example` with required variables.
- Seed script: `scripts/seed-users.mjs`.
- Seed npm command: `npm run seed:users`.
- Seeded users:
  - `user1@example.com` / `password123`
  - `user2@example.com` / `password123`

## Automated Testing
- Vitest configured (`vitest.config.ts`).
- At least one automated test:
  - `src/lib/validators.test.ts`

## Engineering Notes
- Setup and run instructions in `README.md`.
- Deployment path documented in `README.md` (Vercel + Supabase).
- Architecture note in `ARCHITECTURE_NOTE.md`.
- AI workflow note in `AI_WORKFLOW_NOTE.md`.
