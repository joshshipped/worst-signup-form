import { motion, useReducedMotion } from 'motion/react'
import { OgFrame } from '../frame/OgFrame.tsx'
import { readFlags } from '../frame/flags.ts'
import {
  FINALE_RELEASE_DATE,
  HANDLE,
  PRODUCT,
  SERIES_LINE,
  SERIES_TITLE,
  isReleased,
  parts,
} from '../parts.ts'

/** "Sunday 04.10." — the format the teases use. */
function airDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' })
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${weekday} ${day}.${month}.`
}

interface CardProps {
  badge: string
  title: string
  blurb: string
  href: string
  releaseDate: string
  fixDate: string | null
  unlocked: boolean
}

function Card({ badge, title, blurb, href, releaseDate, fixDate, unlocked }: CardProps) {
  const released = unlocked || isReleased(releaseDate)

  const body = (
    <>
      <p className="label-xs text-ink-faint">{badge}</p>
      <h2 className="mt-3 text-2xl">{title}</h2>
      <p className="mt-2 text-ink-muted">{blurb}</p>
      <p className="label-xs mt-6 text-ink-faint">
        {released ? (
          <span className="text-accent">play it →</span>
        ) : (
          <>locked · {airDate(releaseDate)}</>
        )}
        {fixDate && released && <span className="ml-3">the fix: {airDate(fixDate)}</span>}
      </p>
    </>
  )

  const shell = 'rounded-[1.25rem] border border-line bg-surface p-8 h-full block'

  return released ? (
    <a href={href} className={`${shell} transition-colors hover:border-accent/50`}>
      {body}
    </a>
  ) : (
    <div className={`${shell} opacity-55`} aria-disabled="true">
      {body}
    </div>
  )
}

export function IndexPage() {
  const reduced = useReducedMotion()
  const og = readFlags().og
  // `?unlock` previews the released state while building. Production stays honest.
  const unlocked = new URLSearchParams(window.location.search).has('unlock')

  const cards: CardProps[] = [
    ...parts.map((part) => ({
      badge: `Part 0${part.number}`,
      title: part.title,
      blurb: part.ogDescription,
      href: `/${part.id}/`,
      releaseDate: part.releaseDate,
      fixDate: part.fixDate,
      unlocked,
    })),
    {
      badge: 'Finale',
      title: 'The full form',
      blurb: `All four fields in one signup for ${PRODUCT}. There is a skip link. You will want it.`,
      href: '/form/',
      releaseDate: FINALE_RELEASE_DATE,
      fixDate: null,
      unlocked,
    },
  ]

  if (og) {
    return (
      <OgFrame badge="October 2026" title={SERIES_TITLE}>
        <ul className="grid grid-cols-2 gap-5">
          {cards.slice(0, 4).map((card) => (
            <li key={card.href}>
              <Card {...card} />
            </li>
          ))}
        </ul>
      </OgFrame>
    )
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <p className="label-xs text-ink-faint">
        <span className="text-accent">{HANDLE}</span> · October 2026
      </p>
      <h1 className="mt-6 text-[clamp(2.5rem,7vw,4.5rem)]">{SERIES_TITLE}</h1>
      <p className="mt-5 max-w-xl text-lg text-ink-muted">{SERIES_LINE}</p>
      <p className="mt-2 max-w-xl text-ink-faint">
        Every terrible field ships with the version that should have been there instead.
      </p>

      <ul className="mt-14 grid gap-5 sm:grid-cols-2">
        {cards.map((card, index) => (
          <motion.li
            key={card.href}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: reduced ? 0 : index * 0.06 }}
          >
            <Card {...card} />
          </motion.li>
        ))}
      </ul>

      <p className="mt-16 max-w-xl text-sm text-ink-faint">
        {PRODUCT} is not a real product, nothing is stored, and no data leaves the page. The form
        works entirely in your browser — which is the only nice thing about it.
      </p>
    </main>
  )
}
