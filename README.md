# The Worst Signup Form

Built in public for [@josh.shipped](https://instagram.com/josh.shipped) — I build things in
public, bugs, fixes and all.

**One job: let you experience one deliberately terrible form field in a single interaction, and
then show you the version that should have been there instead.**

Four fields air through October 2026 — cookie banner, date of birth, password, CAPTCHA — each as a
bad version on Sunday and its correct twin on Tuesday. On 27.10. all four compose into one signup
form for *Frictionless*, a product that does not exist.

Nothing is stored, nothing is sent, there is no account and no backend.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | type-check (app + node) and build to `dist/` |
| `npm run lint` | oxlint |
| `npm run og` | regenerate `public/og/*.png` — run before any deploy that changes a part |

`npm run og` needs Playwright's Chromium once: `npx playwright install chromium`.

## Pages

Six real HTML entries, no router. A link to part 3 in a DM has to preview part 3, which an SPA
cannot do with static meta tags.

| URL | |
|---|---|
| `/` | series index; parts unlock on their air date |
| `/1/` … `/4/` | one part each |
| `/form/` | the finale: all four fields, one form |

Query flags, read straight from `URLSearchParams`:

| Flag | Effect |
|---|---|
| `?good` | the correct twin instead of the bad field |
| `?record` | hides the good/bad toggle; nothing else changes |
| `?mode=og` | the 1200×630 landscape composition the preview images are shot from |
| `?unlock` | index only: shows every part as released, for checking layout before October |

## Recording

The stage is 1080×1350 design units and scales by one CSS transform: 1:1 when the viewport can
hold it, fit-to-viewport below.

Chrome in fullscreen (F11) on a 2560×1440 display gives a 1440 px tall viewport, so the stage
renders at exactly 1080×1350 with no upscaling. Capture that region, open the part with `?record`,
and the badge, the handle and the next-episode line are already in every frame — there is nothing
to add in an editor.

## Structure

```
src/parts.ts        single source of truth: air dates, teases, titles, OG copy
src/frame/          the recording frame, the stage scale, the query flags
src/fields/<name>/  Bad.tsx + Good.tsx against one FieldProps<T> contract
src/physics/        fixed-timestep loop + AABB, copied from portfolio-game (part 3)
scripts/og.ts       Vite in-process + Playwright → public/og/*.png
```

Every field, bad and good, implements the same contract:

```ts
type FieldProps<T> = {
  value: T
  onChange: (value: T) => void
  onComplete?: () => void
}
```

That is why `?good` is a swapped import and why the finale is composition rather than a second
build.

## Accessibility

This project deliberately carries no accessibility programme — see `PRODUCT.md`. The fields have
real labels and the frame is semantic HTML, and that is the whole of it. Do not take the bad
fields as an example of anything except what not to do.

## Stack

Vite 8 (multi-page via `build.rolldownOptions.input`), React 19, TypeScript 7, Tailwind CSS 4,
Motion 13, Playwright for the preview images. Fonts self-hosted through `@fontsource-variable`.

Fork it and make it worse.
