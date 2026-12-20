/**
 * Single source of truth for the series.
 *
 * Read by: the index page, the recording frame, the OG script, and the Vite plugin
 * that writes each page's <title> and OG tags at build time. Nothing here is
 * duplicated into the HTML files by hand.
 */

/** TODO: replace with the real Vercel domain once the project is deployed. */
export const SITE_URL = 'https://worst-signup-form.vercel.app'

export const HANDLE = '@josh.shipped'

/** The fictional product the form signs you up for. Not a real company. */
export const PRODUCT = 'Frictionless'

export const SERIES_TITLE = 'The Worst Signup Form'
export const SERIES_LINE = 'Building the worst signup form on the internet, one field at a time.'

export type FieldId = 'cookie' | 'birthday' | 'password' | 'captcha'
export type PartId = '1' | '2' | '3' | '4'

export interface Part {
  id: PartId
  number: number
  /** Shown on the index card and as the page heading. */
  title: string
  field: FieldId
  /** ISO date the bad field airs (Sunday). Drives the index lock state. */
  releaseDate: string
  /** ISO date the good twin airs (Tuesday). Part 4 hands over to the finale instead. */
  fixDate: string | null
  /** Bottom line of the recording frame. */
  nextTease: string
  ogTitle: string
  ogDescription: string
}

export const parts: readonly Part[] = [
  {
    id: '1',
    number: 1,
    title: 'The cookie banner',
    field: 'cookie',
    releaseDate: '2026-10-04',
    fixDate: '2026-10-06',
    nextTease: 'Sunday: the date of birth field',
    ogTitle: 'Part 1 — The cookie banner',
    ogDescription: 'Reject all, they said. 47 partners later the counter is going the wrong way.',
  },
  {
    id: '2',
    number: 2,
    title: 'The date of birth field',
    field: 'birthday',
    releaseDate: '2026-10-11',
    fixDate: '2026-10-13',
    nextTease: 'Sunday: the password field',
    ogTitle: 'Part 2 — The date of birth field',
    ogDescription: 'It starts today. Hold minus one day and it speeds up. Plus one day never does.',
  },
  {
    id: '3',
    number: 3,
    title: 'The password field',
    field: 'password',
    releaseDate: '2026-10-18',
    fixDate: '2026-10-20',
    nextTease: 'Sunday: the CAPTCHA',
    ogTitle: 'Part 3 — The password field',
    ogDescription: 'Your characters have mass. Type too fast and they fall out of the box.',
  },
  {
    id: '4',
    number: 4,
    title: 'The CAPTCHA',
    field: 'captcha',
    releaseDate: '2026-10-25',
    fixDate: null,
    nextTease: 'Tuesday: all four fields, one form',
    ogTitle: 'Part 4 — The CAPTCHA',
    ogDescription: 'Prove you are human: draw a straight line. Too straight and you are a robot.',
  },
]

export const FINALE_RELEASE_DATE = '2026-10-27'

export const FINALE_TEASE = 'that was the series · four fields, one form'

export type PageId = 'index' | PartId | 'form'

export interface PageMeta {
  id: PageId
  /** Site-root path, with trailing slash. Also the OG url. */
  path: string
  title: string
  description: string
}

const partPages: PageMeta[] = parts.map((part) => ({
  id: part.id,
  path: `/${part.id}/`,
  title: `${part.ogTitle} — ${SERIES_TITLE}`,
  description: part.ogDescription,
}))

export const pages: readonly PageMeta[] = [
  {
    id: 'index',
    path: '/',
    title: `${SERIES_TITLE} — ${HANDLE}`,
    description: SERIES_LINE,
  },
  ...partPages,
  {
    id: 'form',
    path: '/form/',
    title: `The full form — ${SERIES_TITLE}`,
    description: `Four terrible fields, one signup for ${PRODUCT}. There is a skip link. You will want it.`,
  },
]

export const partById = (id: string): Part | undefined => parts.find((part) => part.id === id)

/** A part is released once its Sunday has arrived, compared on the client. */
export const isReleased = (isoDate: string, now: Date = new Date()): boolean =>
  now >= new Date(`${isoDate}T00:00:00`)
