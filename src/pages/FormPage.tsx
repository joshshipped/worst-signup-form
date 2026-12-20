import { useState } from 'react'
import * as birthday from '../fields/birthday/index.ts'
import * as captcha from '../fields/captcha/index.ts'
import * as cookie from '../fields/cookie/index.ts'
import * as password from '../fields/password/index.ts'
import { Frame } from '../frame/Frame.tsx'
import { OgFrame } from '../frame/OgFrame.tsx'
import { readFlags } from '../frame/flags.ts'
import { FINALE_TEASE, PRODUCT } from '../parts.ts'

interface FormState {
  cookie: cookie.Consent
  birthday: string
  password: string
  captcha: boolean
}

const initialForm = (): FormState => ({
  cookie: cookie.initialConsent(),
  birthday: birthday.initialBirthday(),
  password: password.initialPassword(),
  captcha: captcha.initialCaptcha(),
})

const STEP_LABELS = ['Cookies', 'Date of birth', 'Password', 'Human check'] as const

function summarise(form: FormState, step: number): string {
  switch (step) {
    case 0:
      return form.cookie.acceptedAll
        ? 'all 47 partners active'
        : `${form.cookie.active} of 47 partners active`
    case 1:
      return birthday.formatBirthday(form.birthday)
    case 2:
      return form.password.length > 0 ? '•'.repeat(form.password.length) : 'empty'
    default:
      return 'verified'
  }
}

/** A finished field, folded into one line so the next one has room. */
function Done({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-line py-4">
      <span className="label-xs text-ink-faint">{label}</span>
      <span className="text-ink-muted">
        {detail} <span className="ml-2 text-success">✓</span>
      </span>
    </div>
  )
}

/**
 * The finale is composition, not a new build: the same four bad fields, in signup
 * order, over one form state. Because both twins share the contract, the skip link is
 * a swapped import — nothing here is written twice.
 */
function BadForm({ onSkip }: { onSkip: () => void }) {
  const [form, setForm] = useState<FormState>(initialForm)
  const [step, setStep] = useState(0)

  const next = () => setStep((current) => current + 1)
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const currentField = () => {
    switch (step) {
      case 0:
        return (
          <cookie.Bad
            value={form.cookie}
            onChange={(value) => update('cookie', value)}
            onComplete={next}
          />
        )
      case 1:
        return (
          <birthday.Bad
            value={form.birthday}
            onChange={(value) => update('birthday', value)}
            onComplete={next}
          />
        )
      case 2:
        return (
          <password.Bad
            value={form.password}
            onChange={(value) => update('password', value)}
            onComplete={next}
          />
        )
      default:
        return (
          <captcha.Bad
            value={form.captcha}
            onChange={(value) => update('captcha', value)}
            onComplete={next}
          />
        )
    }
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <div>
        <h1 className="text-[3.25rem]">Sign up for {PRODUCT}</h1>
        <button
          type="button"
          onClick={onSkip}
          className="mt-2 cursor-pointer text-ink-faint underline underline-offset-4 hover:text-accent"
        >
          Just show me a normal form
        </button>
      </div>

      <div>
        {STEP_LABELS.slice(0, step).map((label, index) => (
          <Done key={label} label={label} detail={summarise(form, index)} />
        ))}
      </div>

      {step < STEP_LABELS.length ? (
        <div>{currentField()}</div>
      ) : (
        <div className="rounded-[1.25rem] border border-success/40 bg-success/8 px-8 py-10">
          <p className="text-2xl text-ink">You are signed up.</p>
          <p className="mt-2 text-ink-muted">
            {PRODUCT} does not exist and nothing was stored. You did all of that for nothing.
          </p>
        </div>
      )}

      {step < STEP_LABELS.length && (
        <p className="label-xs text-ink-faint">
          Step <span className="text-accent">{step + 1}</span> of {STEP_LABELS.length}
        </p>
      )}
    </div>
  )
}

/** Every good twin at once — the same four values, four fields, one screen. */
function GoodForm({ onBack }: { onBack: () => void }) {
  const [form, setForm] = useState<FormState>(initialForm)
  const [done, setDone] = useState(false)
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  if (done) {
    return (
      <div className="flex w-full flex-col gap-6">
        <h1 className="text-[3.25rem]">Welcome to {PRODUCT}.</h1>
        <p className="text-xl text-ink-muted">
          That took four fields and about twenty seconds. The other version is still on step two.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="w-fit cursor-pointer text-ink-faint underline underline-offset-4 hover:text-accent"
        >
          Back to the bad one
        </button>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <h1 className="text-[3.25rem]">Sign up for {PRODUCT}</h1>
        <button
          type="button"
          onClick={onBack}
          className="mt-2 cursor-pointer text-ink-faint underline underline-offset-4 hover:text-accent"
        >
          Back to the bad one
        </button>
      </div>

      <cookie.Good value={form.cookie} onChange={(value) => update('cookie', value)} />
      <birthday.Good value={form.birthday} onChange={(value) => update('birthday', value)} />
      <password.Good value={form.password} onChange={(value) => update('password', value)} />
      <captcha.Good value={form.captcha} onChange={(value) => update('captcha', value)} />

      <button
        type="button"
        onClick={() => setDone(true)}
        className="w-fit cursor-pointer rounded-xl bg-accent px-10 py-5 text-xl font-semibold text-[#0F0F0F]"
      >
        Create account
      </button>
    </div>
  )
}

export function FormPage() {
  const flags = readFlags()
  const [plain, setPlain] = useState(flags.good)

  if (flags.og) {
    return (
      <OgFrame badge="The finale" title="The full form">
        <BadForm onSkip={() => {}} />
      </OgFrame>
    )
  }

  return (
    <Frame badge={plain ? 'The full form · the fix' : 'The full form'} tease={FINALE_TEASE}>
      {plain ? <GoodForm onBack={() => setPlain(false)} /> : <BadForm onSkip={() => setPlain(true)} />}
    </Frame>
  )
}
