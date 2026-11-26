---
version: alpha
name: ClinicBook
description: "A calm, premium booking system for private clinics: warm porcelain, deep pine, one action colour, soft clinical shape, and a strict status language."
colors:
  brand:
    pine-500: "#3B7759"
    pine-400: "#1B5A3E"
    pine-700: "#71AA8B"
    brass-500: "#7E6438"
    brass-400: "#61481B"
  light:
    canvas: "#F7F5F0"
    surface: "#FFFDF9"
    surface-muted: "#EFEEE8"
    ink: "#0D100F"
    ink-muted: "#494F4B"
    ink-subtle: "#7B827E"
    line: "rgba(13,16,15,0.10)"
    line-strong: "rgba(13,16,15,0.18)"
    success: "#14683F"
    success-bg: "#E6F4EC"
    warning: "#7A4E0B"
    warning-bg: "#FBF0DA"
    danger: "#98232E"
    danger-bg: "#FBE8E8"
    info: "#1F566E"
    info-bg: "#E8F0F5"
  dark:
    canvas: "#0E1411"
    surface: "#161E1A"
    surface-muted: "#1E2723"
    ink: "#F1F9F4"
    ink-muted: "#B0D5C0"
    ink-subtle: "#71AA8B"
    line: "rgba(241,249,244,0.12)"
    line-strong: "rgba(241,249,244,0.22)"
    success: "#7FDCA9"
    warning: "#F2C46B"
    danger: "#FF9AA2"
    info: "#8FCBE8"
typography:
  display-serif:
    fontFamily: "Instrument Serif"
    fontSize: 56px
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: -0.02em
  display:
    fontFamily: "Instrument Sans"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: -0.04em
  h1:
    fontFamily: "Instrument Sans"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.03em
  h2:
    fontFamily: "Instrument Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.02em
  h3:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  body:
    fontFamily: "Instrument Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  small:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: 0.01em
  mono:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 14px
  xl: 22px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  "2xl": 32px
  "3xl": 40px
  "4xl": 56px
  "5xl": 72px
  "6xl": 104px
motion:
  instant:
    duration: 100ms
  fast:
    duration: 160ms
    timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)"
  base:
    duration: 260ms
    timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)"
  slow:
    duration: 480ms
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
components:
  button-primary:
    backgroundColor: "{colors.brand.pine-500}"
    textColor: "#FFFFFF"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.light.ink}"
    borderColor: "{colors.light.line}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  input:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.ink}"
    borderColor: "{colors.light.line-strong}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.ink}"
    borderColor: "{colors.light.line}"
    rounded: "{rounded.lg}"
    padding: "24px"
  status-confirmed:
    backgroundColor: "{colors.light.success-bg}"
    textColor: "{colors.light.success}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  status-cancelled:
    backgroundColor: "{colors.light.danger-bg}"
    textColor: "{colors.light.danger}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
---

# ClinicBook

## Overview

ClinicBook is a booking product for people who are slightly worried when they open it. The interface should feel like a well-lit private clinic: warm, uncluttered, and quietly confident. It is not a hospital dashboard, a startup landing page, or a design showcase.

The system is built on **Once UI 3.1.1**. Use its components and props first. The tokens here extend Once UI; they do not replace it. No Tailwind, no shadcn, no CSS framework.

Two surfaces share one system:

- **Platform**: marketing, auth, onboarding and dashboard. Always Porcelain/Pine.
- **Tenant public pages**: doctor page, booking and manage. One of four presets chosen by the tenant.

## Design principles

1. **Calm by subtraction.** Remove a border, a shadow or a saturated fill before adding one.
2. **One action colour.** Brand marks only the next step. Never two primary buttons on a screen.
3. **Status is never colour alone.** Every status is a pastel fill, a strong text colour, an icon and a word.
4. **Clinical signal is sacred.** Emergency is the only loud red. It never shares a screen with decoration.
5. **Patient comfort beats density.** Body text is 17px effective, line height near 1.6, touch targets at least 44px.
6. **Staff density is separate.** The dashboard may use smaller labels and tighter tables; the public page never does.
7. **Motion is meaningful or absent.** State changes only. No loops, no bounce, no parallax.
8. **Warm neutrals, never blue-grey.** Porcelain and warm greens reduce fatigue and feel human.

## Colour

The base palette is **Porcelain + Pine + Brass**.

- **Pine `#3B7759`** is the only action colour: primary buttons, links, focus, selection. It always carries white text.
- **Brass `#7E6438`** is decorative punctuation: eyebrows, thin rules, small accents. Never a large fill, never body text.
- **Canvas `#F7F5F0`** and **Surface `#FFFDF9`** are warm, not white. Use `background="page"` and `background="surface"` from Once UI.
- **Ink** is a warm near-black. Muted ink is for secondary text; subtle ink is placeholders and disabled only.
- **Lines** are 1px and low contrast. A card is a surface plus a line plus a whisper shadow, not a heavy box.

The four tenant presets are the only allowed palettes. Each is designed and contrast-tested in light and dark:

| Preset | Mood | Brand | Accent | Fonts |
|---|---|---|---|---|
| `porcelain` | Premium private clinic | Pine | Brass | Instrument |
| `pearl` | Cool clinical trust | Deep teal | Mist | Hanken |
| `clay` | Warm and human | Terracotta | Moss | Bricolage + Hanken |
| `ink` | High-contrast modern | Jade | Lime | Instrument |

Tenants cannot choose arbitrary colours, ramps, CSS or fonts.

## Typography

- **Heading and body:** Instrument Sans (or the preset's pair).
- **Display serif:** Instrument Serif, one hero headline per page, never in forms or tables.
- **Code and data:** IBM Plex Mono with tabular numerals.
- **Labels:** 14px, semibold, sentence case. Eyebrows are 12px uppercase with 0.14em tracking.
- Headings use negative tracking; body stays neutral. Never letterspace body text.
- Body never below 16px on patient surfaces. The dashboard may use 14px labels.
- Use `text-wrap: balance` on headings and `pretty` on paragraphs.

## Spacing and layout

- 4px base scale: 4, 8, 12, 16, 24, 32, 40, 56, 72, 104.
- Container: 1120px max, 24px gutters, 16px on mobile.
- Sections: 104px vertical on desktop, 64px on mobile.
- Long copy: 62ch maximum.
- Mobile first at 360px. One primary action in the first viewport.
- Use Once UI `Grid`, `Row`, `Column` and spacing props. Do not hand-write flex utilities.

## Shape and elevation

| Radius | Value | Use |
|---|---|---|
| xs | 4px | tiny chips |
| sm | 8px | badges, small chips |
| md | 12px | buttons, inputs |
| lg | 14px | cards, panels |
| xl | 22px | dialogs, hero media |
| full | 999px | avatars, pills |

- Soft preset: 8 / 12 / 14 / 22.
- Round preset: 14 / 18 / 22 / 30.
- Conservative preset: 8 / 12 / 14 / 20.
- Shadows: `xs` resting, `s` card, `m` hover, `l` dialog. Nothing else casts a shadow.
- Never stack a border, a shadow and a tinted background on the same card.

## Motion

- 100ms instant feedback, 160ms hover/focus, 260ms menus and cards, 480ms dialogs and reveals.
- Ease standard for state, ease-out for entrances, ease-in for exits.
- A reveal rises 10px and fades once. Siblings stagger by 80ms.
- `prefers-reduced-motion` removes transforms and reveals entirely.
- No infinite animation, no confetti, no bouncing cards.

## Components

Use Once UI components directly. The shared wrappers are thin:

- `PageHeader` — eyebrow, display title, description, actions.
- `SurfaceCard` — surface, 1px line, radius, whisper shadow, optional rail.
- `StatusBadge` — confirmed, pending, waiting, cancelled, completed, blocked, emergency.
- `TimeSlot` — 44px button, tabular numerals, selected/disabled states.
- `PresetPicker` / `TemplatePicker` — shared by onboarding and settings.
- `PublicPageForm` — copy, preset, template and assets in one save.

Button rules:

- One `variant="primary"` per screen.
- Secondary is transparent with a line; tertiary is text-first; ghost is for quiet toolbar actions.
- Destructive uses `tone="danger"`, never a red fill unless confirming a destructive action.
- Loading states keep the label width stable.

Input rules:

- Label above the field; never placeholder-only.
- `focusRing` on forms a keyboard user must complete.
- Error text is specific and plain: "Phone must be an Egyptian mobile number."

## Status system

| Status | Tone | Icon | Word |
|---|---|---|---|
| confirmed | success | check-circle | Confirmed |
| pending | warning | clock | Pending |
| waiting | info | clock | Waiting |
| cancelled | danger | close | Cancelled |
| completed | neutral | check | Completed |
| blocked | neutral | lock | Blocked |
| emergency | danger | warning | Emergency |

The recipe is always: pastel background, strong text, 1px line, icon, word. Never a saturated fill except the emergency banner.

## Accessibility

- WCAG AA on every text pair in both modes; the preset test enforces it.
- Touch targets at least 44px; patient body at least 16px.
- Focus rings visible on every interactive element. Never `outline: none`.
- Status is not colour-only.
- Images have meaningful alt text; decorative images are hidden.
- The page works at 360px with no horizontal scroll.
- No text inside images.

## Voice

A great nurse: warm, plain-spoken, never patronizing.

- Buttons are verbs a patient uses: "Book appointment", "Reschedule", "Cancel".
- Say "blood test", not "phlebotomy".
- Explain before asking.
- No "next-generation", "seamless", "revolutionary", "powered by AI".
- No fake testimonials, fake counts or invented reviews.

## Do

- Use the page and surface backgrounds, never pure white for large areas.
- Keep one primary action per viewport.
- Pair every status with a word and an icon.
- Use tabular numerals for times, dates and IDs.
- Prefer removing a border to adding a shadow.
- Test every screen at 360px and in both modes.

## Don't

- Don't add a second accent colour or a second primary button.
- Don't use brass for body text or large fills.
- Don't use red for anything but errors, cancellation and emergency.
- Don't use gradients on buttons or cards.
- Don't use radii over 22px on the soft preset or pill every card.
- Don't use text below 14px, even legal copy.
- Don't animate faster than 160ms for hover or loop any animation.
- Don't put prices, reviews or medical notes on a booking page.
- Don't let a tenant inject CSS, fonts or arbitrary colours.
- Don't use Tailwind or shadcn "because it is faster".

## Anti-patterns

These are the defaults this system exists to reject:

- Glassmorphism cards, neon gradients, glowing orbs.
- A hero with three primary CTAs.
- Stat cards with invented numbers.
- Coloured status dots without words.
- 8px body text to fit a table.
- Full-page dark mode with pure black and pure white text.
- A different accent colour on every section.
- A tenant page that looks like a different product from the dashboard.
- A preset that fails contrast and is "fixed" at runtime.

## Implementation

- This pass is **CSS only**. The tokens and utilities live in `src/app/globals.css`; they override Once UI's semantic tokens.
- `src/resources/once-ui.config.ts` keeps the Once UI axes (theme, density, border, surface). It is not rewritten in this pass.
- No TSX components, pages or feature code are added.
- Tenant presets and template routing are future work. The CSS currently ships the Porcelain base.
- Deep implementation guide: `docs/DESIGN_SYSTEM.md`.
- Read this file before any UI work. If a value is not here or in `globals.css`, it does not belong in the UI.
