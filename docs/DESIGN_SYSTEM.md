# DESIGN_SYSTEM.md — ClinicBook

> Read `DESIGN.md` first. This file explains the CSS-only implementation in this repo.

## 1. Scope

This pass ships:

- `DESIGN.md` — the design system spec.
- `docs/DESIGN_SYSTEM.md` — this implementation guide.
- `src/app/globals.css` — the CSS tokens, utilities and component recipes.

No TSX components, pages, migrations or feature code were added. The current app keeps its existing smoke page; the CSS applies to every Once UI component automatically.

Tenant-specific themes and template routing are planned in `docs/specs/05-multi-tenant-theming-and-templates.md`. They are not wired in this pass.

## 2. What is where

| Concern | Source of truth |
|---|---|
| Design intent, tokens, anti-patterns | `DESIGN.md` |
| CSS tokens and utilities | `src/app/globals.css` |
| Once UI theme axes (theme, density, border, surface) | `src/resources/once-ui.config.ts` (unchanged) |
| Tenant theming plan | `docs/specs/05-multi-tenant-theming-and-templates.md` |

## 3. How the CSS overrides Once UI

`globals.css` is imported after Once UI's `styles.css` and `tokens.css`. Its rules are unlayered, so they win over Once UI's layered token declarations.

```
Once UI component
  → reads semantic token (--brand-solid-medium, --neutral-on-background-strong, …)
    → overridden in globals.css
      → renders the ClinicBook palette, shape and type
```

Do not edit `node_modules`. Do not add a second token system.

### Type

The CSS loads Instrument Sans, Instrument Serif, Hanken Grotesk, Bricolage Grotesque and IBM Plex Mono from Google Fonts and maps them to Once UI's font variables:

```css
--font-heading: "Instrument Sans", …;
--font-body: "Instrument Sans", …;
--font-label: "Instrument Sans", …;
--font-code: "IBM Plex Mono", …;
--font-display: "Instrument Serif", …;
```

This is the one runtime Google Fonts request in the system. When the app moves to self-hosted fonts, replace the `@import` with `next/font` or local `@font-face`.

### Colour

The base preset is Porcelain / Pine / Brass:

- Brand: pine `#3B7759` (action), with a darker hover.
- Accent: brass `#7E6438` (decorative only).
- Neutral: warm ink `#0D100F` on porcelain `#F7F5F0`, surface `#FFFDF9`.
- Status: success, warning, danger and info have solid, on-solid, on-background, background, border and alpha roles.
- Dark mode overrides every role under `[data-theme="dark"]`.

Use the semantic tokens, not hex:

```tsx
<Button variant="primary">Book appointment</Button>
<Text onBackground="neutral-weak">Secondary copy</Text>
<Row background="surface" border radius="l">…</Row>
```

### Shape and elevation

- Soft clinical radii: 4 / 8 / 12 / 14 / 22px.
- One-pixel lines; shadows are whispers.
- `--shadow-xs` resting, `--shadow-s` card, `--shadow-m` hover, `--shadow-l` dialog.
- Never stack a border, a shadow and a tinted fill on the same card.

### Motion

- 100 / 160 / 260 / 480ms.
- State changes only. `prefers-reduced-motion` removes transforms and reveals.

## 4. Utility classes

Use these when Once UI props are not enough. They are CSS-only and theme-aware.

| Class | Use |
|---|---|
| `.cb-container` | 1120px container with 24px / 16px gutters |
| `.cb-section` | 104px desktop / 64px mobile vertical rhythm |
| `.cb-prose` | 62ch measure |
| `.cb-eyebrow` | 12px uppercase brass label, 0.14em tracking |
| `.cb-serif` | Instrument Serif display accent |
| `.cb-tabular` | tabular numerals for times, dates, IDs |
| `.cb-mono` | IBM Plex Mono with tabular numerals |
| `.cb-card` | surface + 1px line + radius + whisper shadow |
| `.cb-card-interactive` | 1px hover lift |
| `.cb-rail` | 3px brand inline-start rail |
| `.cb-ambient` | subtle brand/accent radial wash |
| `.cb-status` + `.cb-status-{tone}` | pastel status pill |
| `.cb-slot` | 44px booking slot, tabular, struck-through when disabled |
| `.cb-link` | underlined brand link |
| `.cb-focus` | visible focus ring |
| `.cb-rise` | one-time 10px reveal |

Status tones:

```html
<span class="cb-status cb-status-success">Confirmed</span>
<span class="cb-status cb-status-warning">Pending</span>
<span class="cb-status cb-status-info">Waiting</span>
<span class="cb-status cb-status-danger">Cancelled</span>
<span class="cb-status cb-status-neutral">Completed</span>
```

Always pair the class with a word and an icon in the component. Never colour alone.

## 5. Applying the system with Once UI

- Use Once UI components and props first: `Row`, `Column`, `Grid`, `Heading`, `Text`, `Button`, `Input`, `Tag`, `Card`.
- Use `background="page"`, `background="surface"`, `border`, `radius`, `padding`, `gap`, `onBackground`.
- Use `variant="primary"` once per screen. Secondary and ghost are quiet.
- Use `tone="danger"` for destructive actions, never a red fill everywhere.
- Use `Text textVariant="label-strong-s"` for labels, `heading-strong-l` for section headings, `display-strong-s` for page titles.
- Use `time` or `.cb-tabular` for every time and date.
- Use `prefers-reduced-motion`-safe transitions; the CSS already handles it.

## 6. Page recipes

### Marketing

- One headline, one promise, one primary CTA.
- Product UI or typography, not stock medical clichés.
- No fake logos, counts or testimonials.

### Public doctor page

- Name, specialty, photo, about, locations, hours, gallery, booking CTA.
- Default location first; the booking stores the chosen location.
- Mobile: one column, sticky top bar, CTA reachable without a hunt.

### Booking / manage

- Calm, one decision per step.
- Show date, time, doctor, location address and status.
- Never show medical notes or prices.
- Manage links are private and noindex.

### Dashboard

- Staff density: 14px labels, 32–40px rows.
- Status columns, day calendar, walk-ins.
- One primary action per screen.

## 7. Accessibility

- [ ] Contrast AA on text and 3:1 on focus/UI.
- [ ] Body ≥16px on patient surfaces; labels ≥14px.
- [ ] Touch targets ≥44px.
- [ ] Visible focus ring on every control.
- [ ] Status has a word and an icon.
- [ ] Form labels are persistent; errors are specific.
- [ ] Works at 360px with no horizontal scroll.
- [ ] `prefers-reduced-motion` respected.
- [ ] Images have alt text; decorative images are hidden.

## 8. Verify

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Manual:

- The existing smoke page uses the pine primary button, porcelain canvas and Instrument type.
- Toggle light/dark; both palettes are readable.
- Check 360px.
- Check the status classes on a sample page.

## 9. Do not

- Do not hardcode a colour, radius or font in a component; use a token.
- Do not add Tailwind, shadcn or a second design system.
- Do not add a second primary button or a second accent colour.
- Do not use brass for body text or large fills.
- Do not use red for anything but errors, cancellation and emergency.
- Do not add TSX in this pass; tenant theming is the next spec.

## 10. Scope boundary

This pass is intentionally MD + CSS only. Tenant presets, template routing, the settings form and the save flow are future work; they would introduce TSX in a separate, reviewed PR. Do not add them here.
