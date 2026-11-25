---
phase: 2
title: "Scaffold Next.js"
status: pending
priority: P0
effort: "1h"
dependencies: [1]
---

# Phase 2: Scaffold Next.js

## Goal

Create a runnable Next.js 15.5 App Router app at the repo root, with TypeScript strict, ESLint, `src/`, and **no Tailwind**, while preserving every existing doc.

## Files to Create / Modify

- Create: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `next-env.d.ts`, `public/`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Modify: `.gitignore` (merge Next.js entries)
- Do **not** overwrite: `README.md`, `AGENTS.md`, `docs/`, `.github/`, `plans/`

## Tasks & Steps

1. Scaffold in a temporary directory so `create-next-app` doesn't reject the non-empty repo.
   ```bash
   npx create-next-app@15.5 .tmp-scaffold --ts --eslint --app --src-dir --import-alias "@/*" --no-tailwind --use-npm --turbopack
   ```
2. If `--no-tailwind` is rejected, scaffold with the Tailwind prompt answered **No** (interactive), or scaffold with Tailwind and remove it in step 5.
3. Copy only the app files into the repo root: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `next-env.d.ts`, `src/`, `public/`. Skip `.git`, `node_modules`, `README.md`, `.github`, `docs`, `plans`.
4. Merge the generated `.gitignore` into the existing one. Keep the existing doc/plan ignores.
5. If any Tailwind artifacts exist, remove them:
   ```bash
   npm uninstall tailwindcss @tailwindcss/postcss
   ```
   Delete `postcss.config.mjs` and the `@import "tailwindcss";` line from `src/app/globals.css`. Confirm `package.json` has no `shadcn`, `tailwindcss`, or `postcss` entry.
6. Delete the temp directory: `.tmp-scaffold`.
7. Install dependencies: `npm install`.
8. Update `next.config.ts`:
   ```ts
   const nextConfig = {
     experimental: { optimizePackageImports: ["@once-ui-system/core"] },
   };
   export default nextConfig;
   ```
   (Needed for Next 15 webpack builds; harmless under Turbopack.)
9. Confirm `tsconfig.json`: `"strict": true`, `"paths": { "@/*": ["./src/*"] }`, `"noEmit": true`.
10. Add a `typecheck` script now; test scripts land in Phase 4:
    ```json
    "typecheck": "tsc --noEmit"
    ```
11. Replace `src/app/page.tsx` with a minimal placeholder (Once UI comes next):
    ```tsx
    export default function Home() {
      return <main><h1>ClinicBook</h1></main>;
    }
    ```
12. Keep `src/app/globals.css` minimal (no Tailwind directives); Once UI styles are imported in Phase 3.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
npm run dev   # http://localhost:3000 returns the placeholder
```

- [ ] `package.json` exists and has no `tailwindcss` / `shadcn` / `postcss`.
- [ ] `src/app/` exists; `docs/`, `.github/`, `plans/` untouched.
- [ ] `npm run build` passes on the placeholder.

## Risks

- `create-next-app` may create files that collide with the existing repo. Copy selectively, never `cp -r .tmp-scaffold/* .`.
- It may pick Next 16 if the version tag is wrong. Pin `@15.5` and confirm `next` in `package.json` is `15.5.x`.
