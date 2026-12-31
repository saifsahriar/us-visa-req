// @ts-check
import { readFileSync } from 'node:fs'
import { defineConfig } from 'astro/config'
import vercel from '@astrojs/vercel'
import sitemap from '@astrojs/sitemap'

const { meta } = JSON.parse(readFileSync(new URL('./src/data/countries.json', import.meta.url), 'utf8'))
/** Filled at build time by the noindex check below so the sitemap never lists noindexed pages. */
const noindexed = new Set()
const collectNoindex = {
  name: 'collect-noindex',
  hooks: {
    'astro:build:done': ({ dir, pages }) => {
      for (const { pathname } of pages) {
        const file = new URL(pathname === '' ? 'index.html' : `${pathname}index.html`, dir)
        try {
          if (readFileSync(file, 'utf8').includes('name="robots" content="noindex')) noindexed.add(`https://usvisarequirements.com/${pathname}`)
        } catch { /* 404.html and non-HTML routes */ }
      }
    },
  },
}

// https://astro.build/config
export default defineConfig({
  site: 'https://usvisarequirements.com',
  trailingSlash: 'always',
  output: 'static',
  adapter: vercel(),
  integrations: [collectNoindex, sitemap({ filter: page => !noindexed.has(page), lastmod: new Date(meta.reviewed) })],
})
