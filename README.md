# Akij Assessment Platform

Assessment submission for an online test platform with separate employer and candidate panels.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase
- Zustand
- TanStack Query
- React Hook Form
- Zod

## Architecture

The app follows a lightweight BFF-style structure:

`UI -> hooks/services -> Next.js API routes -> Supabase`

Key boundaries:
- `src/components` for UI
- `src/hooks` for reusable client logic
- `src/services/assessment-api.ts` for client API calls
- `src/app/api/*` for route handlers
- `src/lib/server-db.ts` for persistence access

## Implemented Features

### Employer
- Login
- Forgot password support flow
- Dashboard with search and pagination
- Create online test flow
- Question authoring for radio, checkbox, and text questions
- Candidate list and submission review
- Test deletion flow

### Candidate
- Login
- Forgot password support flow
- Dashboard with assigned exams, search, and pagination
- Timed exam flow
- Radio, checkbox, and text answers
- Manual submit and auto-submit on timeout
- Completion state

### Integrity / Reliability
- Tab switch detection
- Fullscreen exit detection
- Offline detection
- Local draft persistence
- Offline submission queue

## Setup

1. Add environment variables to `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

2. Run the SQL in:

```text
supabase/schema.sql
```

3. Install dependencies and start the app

```bash
pnpm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## Validation

```bash
npm run lint
npm run build
```

## Demo Credentials

Employer
- Email: `hr@akij.com`
- Password: `demo123`

Candidate
- Email: `sarah@candidate.com`
- Password: `demo123`
- Email: `rahat@candidate.com`
- Password: `demo123`
- Email: `mehedi@candidate.com`
- Password: `demo123`

## Main Routes

- `/`
- `/employer/login`
- `/employer/dashboard`
- `/employer/tests/new`
- `/candidate/login`
- `/candidate/dashboard`
- `/candidate/exam/[examId]`

## Persistence

The app uses Supabase behind Next.js API routes. The browser does not perform privileged writes directly to Supabase.

Relevant files:
- `src/lib/server-db.ts`
- `src/lib/supabase-rest.ts`
- `supabase/schema.sql`

## Current Scope

- Password reset is implemented as a validated support flow, not an email-delivery workflow
- Text answers are visible to the employer, but manual grading is not implemented
- Demo authentication uses seeded account records, not full Supabase Auth

## Additional Questions

### How would you handle offline mode if a candidate loses internet during an exam?

Answers should be persisted locally during the session, and the submission payload should be queued if the network drops during submit. When connectivity returns, the queued submission should retry automatically. Offline periods should also be recorded as behavioral incidents. In a production system, I would add server-issued attempt timestamps, signed attempt tokens, and stricter reconciliation rules to reduce tampering risk.

### How is behavioral tracking implemented?

Behavioral tracking is collected on the candidate exam screen through browser event listeners:

- `visibilitychange` for tab switching
- `fullscreenchange` for fullscreen exit
- `offline` for connectivity loss

These incidents are stored during the attempt and attached to the final submission payload so the employer can review them later.

### What is the role of custom hooks in this project?

Custom hooks isolate stateful exam logic from rendering logic. In this project they are used for countdown management, draft persistence, offline-aware submission, hydration safety, and behavioral tracking. That keeps the screens smaller and reduces unrelated re-renders.

### Why use Next.js API routes instead of only client-side mock data?

API routes give the project a real request boundary. That makes validation, persistence, and multi-step flows more credible than a browser-only mock. For an assessment submission, that is a stronger engineering signal.

### How would MCP help on a project like this?

The most useful application would be Figma/design inspection and browser debugging support. Figma MCP would reduce UI drift, and DevTools-style tooling would help verify responsive layout, console errors, and timer behavior more efficiently.

### How were AI tools used?

AI was used to accelerate implementation passes and refactors, but browser verification and manual review were still necessary. Generated code was treated as a draft, not as a source of truth.
