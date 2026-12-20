# Product — The Worst Signup Form

## Register

brand / channel series (October 2026)

## Users

Two audiences, one page each.

- **Instagram viewers of @josh.shipped**, arriving from the bio link on a phone, seconds after
  watching a 10-second clip of one terrible field. They want to touch the thing they just saw.
  Mood: amused, impatient, thumb already scrolling.
- **Developers who get the link in a DM or in a comment.** They want to see whether the joke is
  real code and usually land directly on a single part, not on the index.

Nobody "signs up" for anything. There is no product behind the form and no data leaves the page.

## Product Purpose

**One job: let a visitor experience one deliberately terrible form field in a single
interaction — and immediately see the correct version of the same field.**

The bad field is the content. The good twin is the credibility: it proves the author knows what
the right version looks like, which is what turns "funny" into "this person can build forms."

Success:
- A viewer who opens a part page understands the joke within one interaction, without reading.
- Every part is recordable as silent footage with no editing (badge, handle and next-episode tease
  are part of the page, not of a video editor).
- At the end of the month the four fields compose into one form without any of them being rewritten.

The form signs you up for **"Frictionless"**, a fictional product whose name is the joke. No real
brand names, no backend, no login, local state only.

## v1 Scope

In (everything ships before the series starts, so any part can be filmed on demand):

- Six pages: series index, parts 1–4, finale (`/form`).
- Four fields, each as a bad and a good twin against one shared `FieldProps<T>` contract:
  cookie banner, date of birth, password (physics), CAPTCHA submit gate.
- Shared recording frame: fixed 4:5 stage, part badge, handle, next-episode tease, good-version
  toggle; `?good` and `?record` modes.
- `parts.ts` as the single source of truth: release dates, teases, page titles, OG copy.
- Per-page OG/Twitter meta injected from `parts.ts` at build time, so a DM link to part 3
  previews part 3.
- Generated 1200×630 preview images (`npm run og`).
- Finale: composition of the four bad fields over one form state, plus a skip link that swaps all
  four for their good twins.

Explicitly cut:

- Accessibility program. No audits, no screen-reader passes, no reduced-motion variants of the bad
  mechanics. The fields keep real `<label>`s and the frame stays semantic HTML — that is free and
  keeps the fields usable at all — but this project does not carry the channel's a11y promise.
  (The October a11y audit series is cancelled; this project took its slot.)
- Router library, backend, persistence, analytics, cookie storage (the cookie banner is a prop).
- Light theme, i18n, desktop-only or mobile-only special cases beyond the scaled stage.
- Any mechanic that already exists as a famous bad-UI post (volume-slider age picker, phone-number
  slider, fleeing button, escalating password rules).

## Demo Moment

One per part — each must read silently in ten seconds, in a single interaction:

1. **Cookie banner.** "Reject all" opens 47 partner toggles. Switching one off makes the visible
   counter go **up**. The number is the punchline; no text needed.
2. **Date of birth.** The field starts at today. A big "−1 day" button; held down it accelerates,
   blows past 1998, and has to be walked back with a small "+1 day" that has no hold.
3. **Password.** Typed characters are physics bodies stacked in the box. Type too fast and the
   newest character is flung out of the field and is gone from the value.
4. **CAPTCHA.** "Prove you're human: draw a straight line." Draw it well and you are rejected for
   being too precise.
5. **Finale.** All four in one form, in signup order, with a skip link labelled
   "Just show me a normal form".

Each Tuesday's fix clip is the same field, plainly built, in the same frame — the cut between the
two is the content.

## Design System

The shared visual system is defined in the root `DESIGN.md` and is not redefined here: the frame,
the index and every good twin follow it exactly.

One deliberate exception, and it only goes one way: **the bad fields may break the design system on
purpose** (that is part of the joke). The frame around them never does. A bad field that looks
off-brand is in character; a frame that looks off-brand is a bug.
