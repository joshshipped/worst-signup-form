import { useCallback, useState } from 'react'

/**
 * Page modes, read from the query string. No router: the whole app is six real HTML
 * entries, so URLSearchParams is the entire routing layer.
 *
 *   /2/            bad field, toggle visible
 *   /2/?good       the good twin
 *   /2/?record     toggle hidden, nothing else changes
 *   /2/?mode=og    the 1200×630 landscape composition
 */
export interface Flags {
  good: boolean
  record: boolean
  og: boolean
}

export function readFlags(search: string = window.location.search): Flags {
  const params = new URLSearchParams(search)
  return {
    good: params.has('good'),
    record: params.has('record'),
    og: params.get('mode') === 'og',
  }
}

/**
 * The good/bad toggle swaps in place — no reload, so a take does not blink — but still
 * writes the URL, so the address bar stays shareable and `?good` remains a real link.
 */
export function useGoodToggle(): [boolean, () => void] {
  const [good, setGood] = useState(() => readFlags().good)

  const toggle = useCallback(() => {
    setGood((previous) => {
      const next = !previous
      const params = new URLSearchParams(window.location.search)
      params.delete('good')
      const rest = params.toString()
      // Written bare as `?good`, not `?good=`, because that is the link people share.
      const query = next ? (rest ? `good&${rest}` : 'good') : rest
      window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
      return next
    })
  }, [])

  return [good, toggle]
}
