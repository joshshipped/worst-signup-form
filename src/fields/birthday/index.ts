import { formatLong, fromISO } from './dates.ts'

export { Bad } from './Bad.tsx'
export { Good } from './Good.tsx'
export { initialBirthday } from './dates.ts'

/** "Friday, 5 June 1998" from an ISO date — used by the finale's summary row. */
export const formatBirthday = (iso: string): string => formatLong(fromISO(iso))
