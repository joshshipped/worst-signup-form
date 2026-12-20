import { PARTNERS, initialEnabled } from './partners.ts'

/** What the cookie field contributes to the form. */
export interface Consent {
  decided: boolean
  acceptedAll: boolean
  /** How many of the 47 partners are still switched on. */
  active: number
}

export const initialConsent = (): Consent => ({
  decided: false,
  acceptedAll: false,
  active: initialEnabled().filter(Boolean).length,
})

export const TOTAL_PARTNERS = PARTNERS.length
