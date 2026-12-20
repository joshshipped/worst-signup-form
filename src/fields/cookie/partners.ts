/**
 * 47 invented advertising partners. Every name is made up — no real company, product
 * or brand appears anywhere in this project.
 *
 * Built deterministically at module load so the list is identical on every render,
 * every reload and every take.
 */
const STEMS = [
  'Nordvale',
  'Sable',
  'Pinewright',
  'Halcyon',
  'Verrick',
  'Lumenar',
  'Kestrel',
  'Orbiton',
  'Quillmark',
  'Ashgrove',
  'Trevane',
  'Mercato',
  'Duneford',
  'Crosswind',
  'Belamy',
  'Northloop',
] as const

// Seven, deliberately: 7 and 16 are coprime, so stem and suffix only realign after
// 112 rows — all 47 names come out unique while both halves change every row.
const SUFFIXES = [
  'Media',
  'Analytics',
  'Audience Labs',
  'Data Group',
  'Insights',
  'Attribution',
  'Signals',
] as const

const PURPOSES = [
  'Personalised advertising',
  'Audience measurement',
  'Store and access information on a device',
  'Develop and improve services',
  'Create profiles for personalised content',
] as const

export interface Partner {
  name: string
  purpose: string
}

export const PARTNERS: readonly Partner[] = Array.from({ length: 47 }, (_, index) => ({
  name: `${STEMS[index % STEMS.length]} ${SUFFIXES[index % SUFFIXES.length]}`,
  purpose: PURPOSES[(index * 2) % PURPOSES.length],
}))

/**
 * Twelve partners start switched off — "we saved your last choice", says the banner.
 * They are the ammunition: every partner you switch off brings two of them back.
 */
const INITIALLY_OFF = new Set([2, 5, 9, 13, 17, 21, 26, 30, 34, 38, 42, 45])

export const initialEnabled = (): boolean[] =>
  PARTNERS.map((_, index) => !INITIALLY_OFF.has(index))
