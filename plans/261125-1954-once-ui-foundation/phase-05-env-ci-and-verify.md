---
phase: 5
title: "Env, Data Basis, CI & Verify"
status: pending
priority: P0
effort: "1.25h"
dependencies: [4]
---

# Phase 5: Env, Data Basis, CI & Verify

## Goal

Add lazy env validation and Supabase client factories (no schema), pin Node 22, rewrite CI for the real app, deploy to Vercel, and finish issue #1 through a reviewed PR.

## Files to Create / Modify

- Create: `.env.example`, `.nvmrc`, `src/lib/env.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/admin.ts`, `vercel.json`
- Modify: `package.json` (`engines`), `.github/workflows/ci.yml`, `README.md`, `AGENTS.md` (§2 after merge), `docs/PROJECT.md` (plan link)

## Tasks & Steps

1. Install Supabase + env deps:
   ```bash
   npm install @supabase/supabase-js @supabase/ssr zod
   ```
2. Create `src/lib/env.ts` with **lazy** validation so builds pass without secrets:
   ```ts
   import { z } from "zod";

   const publicSchema = z.object({
     NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
     NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
     NEXT_PUBLIC_APP_URL: z.string().url().optional(),
   });

   const serverSchema = z.object({
     SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
     RESEND_API_KEY: z.string().min(1).optional(),
     AI_API_KEY: z.string().min(1).optional(),
   });

   let cachedPublic: z.infer<typeof publicSchema> | undefined;

   export function getPublicEnv() {
     if (!cachedPublic) cachedPublic = publicSchema.parse({
       NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
       NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
       NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
     });
     return cachedPublic;
   }

   export function getServerEnv() {
     return serverSchema.parse({
       SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
       RESEND_API_KEY: process.env.RESEND_API_KEY,
       AI_API_KEY: process.env.AI_API_KEY,
     });
   }
   ```
   Never call these at module top level.
3. Create the three client factories:
   - `client.ts`: `createBrowserClient` from `@supabase/ssr` using `getPublicEnv()`.
   - `server.ts`: `createServerClient` with `cookies()` (await it — Next 15 async cookies) and `getAll`/`setAll` handlers.
   - `admin.ts`: `createClient` with the service-role key; guard with `if (typeof window !== "undefined") throw new Error("admin client is server-only")`.
4. Create `.env.example`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   RESEND_API_KEY=
   AI_API_KEY=
   ```
5. Pin the toolchain: `.nvmrc` = `22`; add `"engines": { "node": ">=22 <23" }` to `package.json`.
6. Rewrite `.github/workflows/ci.yml` (drop the `package.json` guard):
   ```yaml
   name: CI
   on:
     pull_request:
     push: { branches: [main] }
   concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with: { node-version: 22, cache: npm }
         - run: npm ci
         - run: npm run lint
         - run: npm run typecheck
         - run: npm test
         - run: npm run build
   ```
   Keep the job name `Lint, typecheck, test, build` (it is the required status check on `main`).
7. Create `vercel.json`: `{ "regions": ["fra1"] }` (`dxb1` is unavailable on Hobby).
8. Update `README.md`: stack line (`Next.js 15.5 · TypeScript · Once UI · Supabase ...`), quickstart (`npm ci`, `.env.local`, `npm run dev`), and an "English-only Phase 1" note.
9. Clean-room verification:
   ```powershell
   Remove-Item -Recurse -Force node_modules, .next -ErrorAction SilentlyContinue
   npm ci
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
10. Commit and open the PR:
    ```bash
    git add .
    git commit -m "chore(infra): scaffold Next.js + Once UI foundation"
    git push -u origin HEAD
    gh pr create --title "chore(infra): scaffold Next.js + Once UI foundation" --body "Closes #1"
    ```
11. Wait for CI green, merge (branch protection needs 1 review; if no member is available, Mena uses the admin bypass and notes it in the PR).
12. Post-merge, in a small follow-up:
    - Update `AGENTS.md` §2 from "no app yet" to the real state.
    - Add the plan link to `docs/PROJECT.md` §12.
    - Update issue #7 title to "Landing page (English)" and issue #17 wording to English-only.
    - Move issue #1 to **Done**.

## Verification

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
git status --short          # clean
gh run list --limit 1       # success
```

- [ ] CI green on the PR and on `main`.
- [ ] Vercel preview URL returns 200 and renders the Once UI page.
- [ ] Fresh clone → `npm ci` → `npm run dev` works.
- [ ] No secret in git; `.env.example` documents every variable.
- [ ] Issue #1 closed; board → Done.

## Risks

- `cookies()` must be awaited in Next 15; a sync call fails at runtime.
- Service-role key must never reach the client bundle; keep `admin.ts` out of client imports.
- Vercel region `fra1` is supported on Hobby; `dxb1` is not.
- Required status check context must stay exactly `Lint, typecheck, test, build`, otherwise merges block.
