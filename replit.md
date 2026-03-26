# HackerRank Plagiarism Detection System

## Overview

Full-stack HackerRank-style plagiarism detection platform built as a pnpm monorepo. Features student and recruiter roles, coding tests with Monaco Editor, real-time code execution, and AI-powered plagiarism analysis.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Code Editor**: Monaco Editor (@monaco-editor/react)
- **Auth**: localStorage-based (userEmail, userName, userRole)

## Features

### Student Role
- Register/login as student
- Join contests via invite link
- Take coding tests with Monaco Editor (Python, JavaScript, C++, Java)
- Run code against visible test cases
- Submit final answers
- View submission history with plagiarism scores

### Recruiter Role
- Register/login as recruiter
- Create coding contests with multiple questions and test cases (public/hidden)
- View dashboard of all contests with status (upcoming/active/past)
- Manage contests: view overview, questions, and plagiarism reports
- Review flagged submissions with inline code viewer and analysis details
- Confirm or dismiss plagiarism flags

### Plagiarism Detection Engine (pure TypeScript)
- **Winnowing Algorithm** (structural fingerprinting with k-grams + sliding windows)
- **Cosine Similarity** (TF vector comparison with tokenization)
- **AI Code Detection** (heuristics: comment density, vocabulary, type annotations, function decomposition)
- Combined score: Winnowing (60%) + Cosine (40%)
- Auto-flags submissions with >60% similarity or >60% AI confidence

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── algorithms/ # Plagiarism detection algorithms (TS)
│   │       │   ├── winnowing.ts   # Winnowing fingerprinting
│   │       │   ├── cosine.ts      # Cosine similarity
│   │       │   └── aiDetector.ts  # AI code detection
│   │       └── routes/
│   │           └── index.ts       # All API routes
│   └── hackerrank-app/     # React + Vite frontend
│       └── src/
│           ├── pages/
│           │   ├── landing.tsx
│           │   ├── login.tsx
│           │   ├── register.tsx
│           │   ├── student/
│           │   │   ├── dashboard.tsx
│           │   │   ├── compete.tsx
│           │   │   ├── join-contest.tsx
│           │   │   ├── test.tsx     # Monaco Editor test page
│           │   │   ├── submissions.tsx
│           │   │   └── profile.tsx
│           │   └── recruiter/
│           │       ├── dashboard.tsx
│           │       ├── create-contest.tsx
│           │       └── manage-contest.tsx  # Plagiarism review UI
│           ├── components/
│           │   └── layout.tsx  # Nav + layout wrapper
│           └── lib/
│               └── auth.ts     # localStorage auth helpers
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/index.ts  # users, tests, test_questions, question_test_cases, submissions
└── pnpm-workspace.yaml
```

## Database Schema

- `users` — email, first_name, last_name, password (bcrypt), role (student/recruiter)
- `tests` — title, duration, recruiterID, startTime, endTime, status
- `test_questions` — testID, title, description, inputFormat, outputFormat, constraints, points
- `question_test_cases` — questionID, input_data, expected_output, is_hidden
- `submissions` — testID, questionID, studentEmail, code, language, similarityScore, aiDetectionConfidence, status (Passed/Flagged), suspectedTool, matchedSources, recruiterDecision

## API Routes

All routes mounted at `/api`:
- `POST /login` — authenticate user
- `POST /register` — create user account
- `GET /user/:email` — get user profile
- `GET /recruiter/tests/:email` — list recruiter's contests
- `POST /create-contest` — create new contest with questions + test cases
- `GET /contest-details/:testID` — contest overview + stats
- `GET /contest-questions/:testID` — questions for a contest
- `GET /contest-reports/:testID` — plagiarism reports for submissions
- `POST /plagiarism/:submissionID/decision` — confirm or dismiss flag
- `POST /verify-contest` — validate invite link
- `GET /test-questions/:testID` — questions for taking a test
- `POST /run-code` — execute code against visible test cases
- `POST /final-submission` — submit + trigger plagiarism analysis
- `GET /student-submissions/:email` — student's submission history

## Development

```bash
# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend
pnpm --filter @workspace/hackerrank-app run dev

# Push DB schema changes
pnpm --filter @workspace/db run push

# Regenerate API types after openapi.yaml changes
pnpm --filter @workspace/api-spec run codegen
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- Run codegen: `pnpm --filter @workspace/api-spec run codegen`
