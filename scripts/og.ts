import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium, type Page } from 'playwright'
import { createServer } from 'vite'
import { pages, type PageId } from '../src/parts.ts'

const OUT_DIR = path.resolve(import.meta.dirname, '../public/og')
const PORT = 5199

/**
 * A preview of an empty field is a preview of nothing. Each page gets driven into the
 * state that shows the joke before the shutter opens — in the script, so the field
 * components stay free of demo-only props.
 */
const prepare: Partial<Record<PageId, (page: Page) => Promise<void>>> = {
  '1': async (page) => {
    await page.getByRole('button', { name: 'Reject all' }).click()
    await page.locator('[role=switch][aria-checked=true]').first().click()
    await page.waitForTimeout(700)
  },
  '2': async (page) => {
    const minus = page.getByRole('button', { name: '− 1 day' })
    const box = await minus.boundingBox()
    if (!box) return
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(2600)
    await page.mouse.up()
    await page.waitForTimeout(1400)
  },
  '3': async (page) => {
    await page.locator('#password-box').focus()
    for (const char of 'hunter') {
      await page.keyboard.press(char)
      await page.waitForTimeout(45)
    }
    // Caught mid-flight: the characters are still on their way out.
    await page.waitForTimeout(260)
  },
  '4': async (page) => {
    const pad = page.locator('svg').first()
    const box = await pad.boundingBox()
    if (!box) return
    const y = box.y + box.height / 2
    const x0 = box.x + 50
    const width = box.width - 100
    await page.mouse.move(x0, y)
    await page.mouse.down()
    for (let index = 1; index <= 36; index++) {
      const t = index / 36
      await page.mouse.move(x0 + width * t, y + 2 * Math.sin(t * Math.PI * 3))
    }
    await page.mouse.up()
    await page.waitForTimeout(400)
  },
}

// Vite runs in this process: no spawned npm child, and therefore no orphaned server
// to kill afterwards — which on Windows is a genuine problem, not a theoretical one.
const server = await createServer({
  mode: 'development',
  server: { port: PORT, strictPort: true },
})
await server.listen()

const base = server.resolvedUrls?.local[0] ?? `http://localhost:${PORT}/`
await mkdir(OUT_DIR, { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1200, height: 630 },
  // Explicit: Windows display scaling would otherwise change the output size.
  deviceScaleFactor: 1,
})

try {
  for (const page of pages) {
    const tab = await context.newPage()
    await tab.goto(new URL(`.${page.path}?mode=og&record`, base).href, {
      waitUntil: 'networkidle',
    })
    await tab.evaluate(() => document.fonts.ready)
    await prepare[page.id]?.(tab)

    const file = path.join(OUT_DIR, `${page.id}.png`)
    await tab.screenshot({ path: file, type: 'png' })
    await tab.close()
    console.log(`og: ${page.path} → public/og/${page.id}.png`)
  }
} finally {
  await browser.close()
  await server.close()
}
