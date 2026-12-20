import { fieldRegistry } from '../fields/registry.tsx'
import { Frame, GoodToggle } from '../frame/Frame.tsx'
import { OgFrame } from '../frame/OgFrame.tsx'
import { readFlags, useGoodToggle } from '../frame/flags.ts'
import { parts, partById, PRODUCT, type Part, type PartId } from '../parts.ts'

function Badge({ part, good }: { part: Part; good: boolean }) {
  const number = String(part.number).padStart(2, '0')
  return good ? (
    <>
      Part <span className="text-accent">{number}</span> · The fix
    </>
  ) : (
    <>
      Part <span className="text-accent">{number}</span> / {String(parts.length).padStart(2, '0')}
    </>
  )
}

/** The signup context around the single field, so the stage reads as a form on sight. */
function Stage({ part, good }: { part: Part; good: boolean }) {
  const entry = fieldRegistry[part.field]

  return (
    <div className="flex w-full flex-col gap-10">
      <div className="flex flex-col gap-3">
        <p className="label-xs text-ink-faint">
          Create your {PRODUCT} account · step {part.number} of {parts.length}
        </p>
        <h1 className="text-[3.5rem]">{entry.prompt}</h1>
      </div>
      {/* Remount on toggle: comparing the twins is the content, so both start clean. */}
      <div key={good ? 'good' : 'bad'}>{entry.render(good)}</div>
    </div>
  )
}

export function PartPage({ id }: { id: PartId }) {
  const part = partById(id)
  if (!part) throw new Error(`unknown part: ${id}`)

  const flags = readFlags()
  const [good, toggle] = useGoodToggle()

  if (flags.og) {
    return (
      <OgFrame badge={<Badge part={part} good={false} />} title={part.title}>
        {fieldRegistry[part.field].render(false)}
      </OgFrame>
    )
  }

  return (
    <Frame
      badge={<Badge part={part} good={good} />}
      tease={part.nextTease}
      toggle={flags.record ? undefined : <GoodToggle good={good} onToggle={toggle} />}
    >
      <Stage part={part} good={good} />
    </Frame>
  )
}
