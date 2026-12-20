import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/tokens.css'

/** Every HTML entry funnels through here: one root, one stylesheet. */
export function mount(node: ReactNode): void {
  const root = document.getElementById('root')
  if (!root) throw new Error('#root is missing from the HTML entry')
  createRoot(root).render(node)
}
