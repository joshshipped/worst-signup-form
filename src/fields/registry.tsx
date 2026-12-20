import type { ReactNode } from 'react'
import type { FieldId } from '../parts.ts'
import { Standalone } from './Standalone.tsx'
import * as cookie from './cookie/index.ts'
import * as birthday from './birthday/index.ts'
import * as password from './password/index.ts'
import * as captcha from './captcha/index.ts'

/**
 * What a part page needs to show one field on its own. The generic value type is
 * deliberately hidden behind `render`: the part page does not care what a cookie
 * consent record looks like. The finale, which shares one state across all four
 * fields, imports the typed components directly instead.
 */
export interface FieldEntry {
  id: FieldId
  /** Heading over the field on the stage and in the link preview. */
  prompt: string
  render: (good: boolean) => ReactNode
}

export const fieldRegistry: Record<FieldId, FieldEntry> = {
  cookie: {
    id: 'cookie',
    prompt: 'We value your privacy',
    render: (good) => (
      <Standalone Field={good ? cookie.Good : cookie.Bad} initial={cookie.initialConsent} />
    ),
  },
  birthday: {
    id: 'birthday',
    prompt: 'When were you born?',
    render: (good) => (
      <Standalone Field={good ? birthday.Good : birthday.Bad} initial={birthday.initialBirthday} />
    ),
  },
  password: {
    id: 'password',
    prompt: 'Choose a password',
    render: (good) => (
      <Standalone Field={good ? password.Good : password.Bad} initial={password.initialPassword} />
    ),
  },
  captcha: {
    id: 'captcha',
    prompt: 'Prove you are human',
    render: (good) => (
      <Standalone Field={good ? captcha.Good : captcha.Bad} initial={captcha.initialCaptcha} />
    ),
  },
}
