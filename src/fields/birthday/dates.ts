const DAY_MS = 86_400_000

/** Today, at local midnight — the date the bad field starts on. */
export const today = (): Date => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export const toISO = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const fromISO = (iso: string): Date => new Date(`${iso}T00:00:00`)

export const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const daysBetween = (from: Date, to: Date): number =>
  Math.round((to.getTime() - from.getTime()) / DAY_MS)

export const formatLong = (date: Date): string =>
  date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

/** Whole years between the date and today. Negative for dates in the future. */
export const ageOn = (date: Date, now: Date = today()): number => {
  let age = now.getFullYear() - date.getFullYear()
  const hadBirthday =
    now.getMonth() > date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() >= date.getDate())
  if (!hadBirthday) age -= 1
  return age
}

/** The bad field refuses to go further back than this. */
export const EARLIEST = new Date(1900, 0, 1)

export const initialBirthday = (): string => toISO(today())
