---
phase: 3
title: "Once UI Setup"
status: pending
priority: P0
effort: "1.5h"
dependencies: [2]
---

# Phase 3: Once UI Setup

## Goal

Install `@once-ui-system/core` 3.1.1 and wire config, providers, fonts, theme initialization and a smoke page that proves Once UI renders correctly in English (LTR).

## Files to Create / Modify

- Create: `src/resources/once-ui.config.ts`, `src/app/providers.tsx`
- Modify: `package.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

## Tasks & Steps

1. Install the design system only. Its heavy peers are optional; do not install them.
   ```bash
   npm install @once-ui-system/core@3.1.1
   ```
2. Create `src/resources/once-ui.config.ts`:
   ```ts
   import { defineConfig } from "@once-ui-system/core/config";
   import { Geist, Geist_Mono } from "next/font/google";

   const heading = Geist({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-heading" });
   const body = Geist({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-body" });
   const label = Geist({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-label" });
   const code = Geist_Mono({ subsets: ["latin"], weight: ["400","500"], variable: "--font-code" });

   export const { baseURL, fonts, style, dataStyle } = defineConfig({
     baseURL: "http://localhost:3000",
     fonts: { heading, body, label, code },
     style: {
       theme: "system",
       neutral: "gray",
       brand: "blue",
       accent: "indigo",
       solid: "contrast",
       solidStyle: "flat",
       border: "playful",
       surface: "filled",
       transition: "all",
       scaling: "100",
       density: "normal",
     },
     dataStyle: { variant: "gradient", mode: "categorical" },
   });
   ```
   When Mena provides the brand hex, replace `brand: "blue"` with `brand: "custom", brandSeed: "#HEX"` and re-run `ThemeInit`.
3. Create `src/app/providers.tsx` as a client component:
   ```tsx
   "use client";
   import {
     DataThemeProvider,
     IconProvider,
     LayoutProvider,
     ThemeProvider,
     ToastProvider,
   } from "@once-ui-system/core";
   import { dataStyle, style } from "@/resources/once-ui.config";

   export function Providers({ children }: { children: React.ReactNode }) {
     return (
       <LayoutProvider>
         <ThemeProvider {...style}>
           <DataThemeProvider {...dataStyle}>
             <ToastProvider>
               <IconProvider>{children}</IconProvider>
             </ToastProvider>
           </DataThemeProvider>
         </ThemeProvider>
       </LayoutProvider>
     );
   }
   ```
   Import `LayoutProvider` from the **package root**, not `@once-ui-system/core/next`. The `/next` entry re-exports server-only OG modules (`node:fs/promises`, `next/og`), which breaks the client webpack build with `UnhandledSchemeError`. Next link/image adapters are deferred until a feature actually needs them.
4. Rewrite `src/app/layout.tsx`:
   ```tsx
   import "@once-ui-system/core/css/styles.css";
   import "@once-ui-system/core/css/tokens.css";
   import "./globals.css";
   import { ThemeInit } from "@once-ui-system/core";
   import { dataStyle, fonts, style } from "@/resources/once-ui.config";
   import { Providers } from "./providers";

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html
         lang="en"
         dir="ltr"
         className={[fonts.heading.variable, fonts.body.variable, fonts.label.variable, fonts.code.variable].join(" ")}
       >
         <head>
           <ThemeInit config={style} dataStyle={dataStyle} />
         </head>
         <body>
           <Providers>{children}</Providers>
         </body>
       </html>
     );
   }
   ```
5. Keep `src/app/globals.css` minimal. No Tailwind import. At most:
   ```css
   html, body { margin: 0; min-height: 100%; }
   ```
6. Build the smoke page `src/app/page.tsx` with real Once UI components (import from `@once-ui-system/core`):
   - `Column as="main"` centered, `maxWidth="l"`, `padding="40"`, section gap `"24"`.
   - `Heading variant="display-strong-s"` and `Text`.
   - A static panel: `<Column background="surface" border radius="l" padding="24" gap="16">`.
   - `Button`, `Input` (with `label`), `Select` (with `options`), `Tag`, `ThemeSwitcher`.
   - Keep it English-only.
7. Start the dev server and verify:
   - Once UI styles load (buttons/paddings are visibly Once UI, not browser default).
   - `--font-heading` resolves to Geist in DevTools.
   - `<html>` has the theme data attributes and switches light/dark without a flash.
   - No console errors or hydration warnings.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
npm run dev   # manual checks on http://localhost:3000
```

- [ ] `@once-ui-system/core` is `3.1.1` in `package.json`.
- [ ] Home renders heading, panel, Button, Input, Select, Tag, ThemeSwitcher.
- [ ] Light/dark switch works; no FOUC on reload.
- [ ] `npm run build` passes.

## Risks

- Importing `LayoutProvider` from the root silently degrades links/images; it **must** come from `@once-ui-system/core/next`.
- `ThemeInit` must be in `<head>`; in `<body>` the first paint flashes.
- `Card` is interactive-only in Once UI; for static panels use `Column background="surface" border radius="l"`.
- If a font variable is missing, Once UI falls back silently. Verify all four `.variable` classes on `<html>`.
