---
phase: 4
title: "Tooling & Tests"
status: pending
priority: P0
effort: "1h"
dependencies: [3]
---

# Phase 4: Tooling & Tests

## Goal

Enforce code quality and create the test harness the team will use: Prettier, stricter ESLint, Vitest unit tests, and a local Playwright smoke test.

## Files to Create / Modify

- Create: `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `tests/setup.ts`, `tests/unit/cn.test.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `src/lib/cn.ts`
- Modify: `eslint.config.mjs`, `package.json`

## Tasks & Steps

1. Install dev dependencies:
   ```bash
   npm install -D prettier eslint-config-prettier vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
   ```
   Install `clsx` as a direct dependency (Once UI uses it internally; don't rely on a transitive):
   ```bash
   npm install clsx
   ```
2. Add `src/lib/cn.ts`:
   ```ts
   import { clsx, type ClassValue } from "clsx";
   export function cn(...inputs: ClassValue[]) {
     return clsx(inputs);
   }
   ```
3. Add `.prettierrc`:
   ```json
   { "semi": true, "singleQuote": false, "trailingComma": "all", "printWidth": 100 }
   ```
   Add `.prettierignore`: `.next`, `node_modules`, `package-lock.json`, `plans`, `docs`, `public`.
4. Update `eslint.config.mjs`:
   - Extend `next/core-web-vitals` and `next/typescript`.
   - Add `eslint-config-prettier`.
   - Rules: `@typescript-eslint/no-explicit-any: "error"`, `no-console: ["warn", { allow: ["warn", "error"] }]`.
5. Add `vitest.config.ts`:
   ```ts
   import { defineConfig } from "vitest/config";
   import react from "@vitejs/plugin-react";
   import path from "node:path";

   export default defineConfig({
     plugins: [react()],
     test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"], include: ["tests/unit/**/*.test.{ts,tsx}"] },
     resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
   });
   ```
6. Add `tests/setup.ts`: `import "@testing-library/jest-dom/vitest";`
7. Add `tests/unit/cn.test.ts` covering `cn("a", false && "b", "c")` → `"a c"` and conditional/array inputs.
8. Add `playwright.config.ts`:
   - `testDir: "tests/e2e"`, `baseURL: "http://127.0.0.1:3000"`.
   - `webServer: { command: "npm run dev", url: "http://127.0.0.1:3000", reuseExistingServer: !process.env.CI }`.
   - `projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }]`.
9. Add `tests/e2e/smoke.spec.ts`: open `/`, expect the ClinicBook heading visible, expect no console `error` events.
10. Add scripts to `package.json`:
    ```json
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
    ```
11. Install the Chromium browser locally (not in CI): `npx playwright install chromium`.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- [ ] `npm test` runs Vitest and passes.
- [ ] `npm run lint` has no errors; `format:check` passes.
- [ ] `npm run test:e2e` opens the app in Chromium and passes.
- [ ] `package.json` has all scripts the CI expects.

## Risks

- Playwright in CI needs `npx playwright install --with-deps`; keep E2E out of CI (issue #19 owns it).
- `jsdom` cannot render some server-only Once UI paths; test pure helpers/components only.
- Prettier may reformat existing docs; `.prettierignore` excludes `docs/` and `plans/`.
