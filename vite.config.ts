import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { pages, SERIES_TITLE, SITE_URL, type PageId } from './src/parts.ts'

const root = import.meta.dirname

/** `<root>/1/index.html` → `1`, `<root>/index.html` → `index`. */
function pageIdForFile(filename: string): PageId | undefined {
  const relative = path.relative(root, filename).split(path.sep).join('/')
  const dir = relative.replace(/(^|\/)index\.html$/, '')
  const id = dir === '' ? 'index' : dir
  return pages.find((page) => page.id === id)?.id
}

/**
 * Writes each page's title and social meta from src/parts.ts, in dev and in build.
 * The six HTML files stay dumb shells — a link to part 3 has to preview part 3, which
 * is the whole reason this app is multi-page instead of a router.
 */
function partsMeta(): Plugin {
  return {
    name: 'worst-signup-form:parts-meta',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const id = pageIdForFile(ctx.filename)
        const page = pages.find((candidate) => candidate.id === id)
        if (!page) return

        const url = `${SITE_URL}${page.path}`
        const image = `${SITE_URL}/og/${page.id}.png`
        const meta = (attrs: Record<string, string>) =>
          ({ tag: 'meta', attrs, injectTo: 'head' }) as const

        return {
          html,
          tags: [
            { tag: 'title', children: page.title, injectTo: 'head' } as const,
            meta({ name: 'description', content: page.description }),
            meta({ property: 'og:type', content: 'website' }),
            meta({ property: 'og:site_name', content: SERIES_TITLE }),
            meta({ property: 'og:title', content: page.title }),
            meta({ property: 'og:description', content: page.description }),
            meta({ property: 'og:url', content: url }),
            meta({ property: 'og:image', content: image }),
            meta({ property: 'og:image:width', content: '1200' }),
            meta({ property: 'og:image:height', content: '630' }),
            meta({ name: 'twitter:card', content: 'summary_large_image' }),
            meta({ name: 'twitter:title', content: page.title }),
            meta({ name: 'twitter:description', content: page.description }),
            meta({ name: 'twitter:image', content: image }),
          ],
        }
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), partsMeta()],
  build: {
    // Vite 8: rolldownOptions. Never add a rollupOptions block next to it — when both
    // exist, Vite silently ignores rollupOptions.
    rolldownOptions: {
      input: Object.fromEntries(
        pages.map((page) => [
          page.id,
          path.resolve(root, page.id === 'index' ? 'index.html' : `${page.id}/index.html`),
        ]),
      ),
    },
  },
})
