# Akij Assessment Platform

This repository contains a Next.js implementation of the assessment task for an online test platform with separate employer and candidate panels.

The project is built as a small BFF-style app:

`UI -> hooks/services -> Next.js API routes -> Supabase`

That keeps the frontend and backend concerns separate while still staying lightweight enough for an assessment project.

## Tech stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- TypeScript
- Supabase
- Zustand
- React Query
- React Hook Form
- Zod

## What is implemented

### Employer panel

- Login with password visibility toggle
- Forgot password dialog with API-backed validation
- Dashboard with:
  - search
  - persisted exam list
  - delete test action
  - candidate review modal
- Multi-step test creation flow
- Add/edit/remove questions
- Support for:
  - radio questions
  - checkbox questions
  - text questions
- Shared rich text editor for text-based authoring
- Candidate submission review with:
  - submitted / pending status
  - auto-scored objective answers
  - pending manual-review count for text answers
  - behavioral incident log

### Candidate panel

- Login with password visibility toggle
- Forgot password dialog with API-backed validation
- Dashboard with assigned exams and search once exams have been created from the employer panel
- Exam flow with:
  - question-by-question navigation
  - timer countdown
  - manual submit
  - auto-submit on timeout
  - radio / checkbox / text answer support
  - local draft persistence
  - offline submission queue
  - completion state

### Exam integrity features

- Tab switch detection via `visibilitychange`
- Fullscreen exit detection via `fullscreenchange`
- Offline event detection via `offline`
- Incident payload attached to the final submission

## Data and persistence

The app now uses Supabase as its persistence layer.

Relevant files:

- `src/lib/server-db.ts`
- `src/lib/supabase-rest.ts`
- `supabase/schema.sql`

Current data behavior:

- the database uses seeded demo employer/candidate accounts
- exams are created from the employer panel and stored in Supabase
- submissions are stored in Supabase
- deleting an exam removes the exam and its related child records through cascading foreign keys
- candidate exam assignment is stored separately from the candidate user record

The frontend still talks only to the app's `/api/*` routes. Supabase is used behind the route handlers, not directly from the browser for privileged writes.

## Architecture notes

- UI is split into reusable components under `src/components`
- async server interaction goes through `src/services/assessment-api.ts`
- route handlers under `src/app/api/*` act as the backend layer
- Supabase persistence is wrapped behind `src/lib/server-db.ts`
- Zod is used for request validation in key API routes
- Zustand is limited to client-side session and draft state
- reusable exam logic is extracted into hooks under `src/hooks`

## Project structure

```text
src/
  app/
  components/
  hooks/
  lib/
  services/
  store/
  types/
supabase/
```

## Run locally

1. Add environment variables to `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

2. Run the SQL in `supabase/schema.sql` in your Supabase project

3. Install dependencies and start the app

```bash
pnpm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Validation:

```bash
npm run lint
npm run build
```

## Demo credentials

Employer:

- Email: `hr@akij.com`
- Password: `demo123`

Candidate:

- Email: `sarah@candidate.com`
- Password: `demo123`

Additional demo candidates exist in Supabase and can be auto-assigned when an employer creates a test.

## Main routes

- `/`
- `/employer/login`
- `/employer/dashboard`
- `/employer/tests/new`
- `/candidate/login`
- `/candidate/dashboard`
- `/candidate/exam/[examId]`

## Important implementation notes

### How online tests are saved

When an employer creates a test, the UI sends a `POST` request to:

- `/api/employer/exams`

The route handler validates the payload and persists the exam into Supabase. Newly created tests then appear in the employer dashboard and in assigned candidate dashboards.

### How tests are deleted

Deleting a test sends a `DELETE` request to:

- `/api/employer/exams/[examId]`

That removes:

- the exam
- related submissions
- assignment records
- question records

### How behavioral tracking works

Behavior tracking is collected on the candidate exam screen through browser event listeners:

- `visibilitychange` -> tab switch incident
- `fullscreenchange` -> fullscreen exit incident
- `offline` -> connectivity loss incident

These incidents are stored during the exam session and included in the final submission payload. The employer can review them later from the candidate detail view.

## Current scope

- password reset is a validated support flow, not an outbound email workflow
- text-answer review is visible to the employer, but manual grading is not implemented yet
- the app uses Supabase as a backend, but demo auth still uses seeded account records rather than full Supabase Auth

## Additional questions

### How would you handle offline mode if a candidate loses internet during an exam?

I would treat offline mode as a reliability problem first and an integrity problem second.

In this implementation:

1. answers are persisted locally as the candidate types
2. the timer continues client-side for the active session
3. if submission happens while offline, the final payload is queued locally
4. when connectivity returns, the queued submission is retried automatically
5. offline intervals are recorded as behavioral incidents

For a production system, I would add server-issued exam start timestamps, signed attempt tokens, stricter reconciliation rules, and encrypted local persistence to reduce clock drift and tampering risk.

### What is the role of custom hooks in this project?

Custom hooks are used to keep the exam flow from collapsing into one oversized component. They isolate logic that has its own lifecycle and state transitions, especially:

- countdown management
- draft persistence
- offline-aware submission
- behavioral tracking

That keeps rendering concerns separate from session logic and reduces accidental re-renders from unrelated state changes.

### Why use Next.js API routes instead of only client-side mock data?

Pure client-side mock state is fast to start with, but it weakens the submission because it avoids the harder parts of the problem: request boundaries, validation, and persistence.

Using route handlers here gives three benefits:

1. the UI talks to a real backend interface
2. request payloads can be validated consistently
3. exam creation, deletion, and submission survive reloads

For an assessment, that is a better signal than a purely in-browser mock.

### How would MCP help on a project like this?

The most practical use would be design and debugging workflow support rather than novelty.

- Figma MCP would help reduce implementation drift by exposing screen structure, spacing, and component details directly from the design source
- DevTools MCP would help automate responsive inspection, console monitoring, and timing-flow verification

That would be useful here because the project is judged on both UI fidelity and interaction correctness.

### How AI tools were used

AI was useful for accelerating drafts and refactors, but not as a source of truth.

The useful workflow was:

1. generate a narrow implementation pass
2. inspect behavior in the browser
3. tighten types and validation
4. remove or rewrite code that did not hold up under review

That is the only way AI-assisted code remains maintainable in an assessment setting.

## Deliverables

- Source code: included in this repository
- Setup instructions: included in this README
- Q&A responses: included in this README
- Live demo: local development server at `http://localhost:3000`
- Video link: not generated in this environment
