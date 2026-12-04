import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// The brand palette lives in three places: the generator that draws the logo
// files, the CSS tokens the app uses, and the brand document. This keeps them
// in step, and checks that the files the page and the document point to exist.
const root = resolve(__dirname, '..')
const read = (file: string) => readFileSync(resolve(root, file), 'utf8')

const PALETTE: Record<string, { python: string; css: string }> = {
  '#24204F': { python: 'DEEP_INDIGO', css: '--brand-ink' },
  '#3F3FA3': { python: 'INDIGO', css: '--brand-indigo' },
  '#6B3FA0': { python: 'VIOLET', css: '--brand-violet' },
  '#B4B6FF': { python: 'LAVENDER', css: '--brand-lavender' },
  '#EEEEFF': { python: 'MIST', css: '--brand-mist' },
  '#FFC44D': { python: 'DETECTION_AMBER', css: '--brand-amber' },
}

describe('brand palette', () => {
  const generator = read('scripts/brand/make-brand.py')
  const css = read('src/styles/main.css')
  const doc = read('docs/brand/BRAND_IDENTITY.md')

  for (const [hex, { python, css: token }] of Object.entries(PALETTE)) {
    it(`${hex} is the same in the generator, the CSS (${token}) and the brand document`, () => {
      expect(generator).toMatch(new RegExp(`^${python} = '${hex}'`, 'm'))
      expect(css.toLowerCase()).toContain(`${token}: ${hex.toLowerCase()};`)
      expect(doc).toContain(`\`${hex}\``)
    })
  }

  it('marks one detection in amber in the favicon and the symbol, and uses no other warm colour', () => {
    for (const file of ['public/favicon.svg', 'public/quantica-mark.svg']) {
      const colours = new Set(read(file).match(/#[0-9A-F]{6}/gi)?.map((c) => c.toUpperCase()))
      expect([...colours].sort()).toEqual(['#24204F', '#B4B6FF', '#FFC44D'])
      expect(read(file).match(/#FFC44D/g)).toHaveLength(1)
    }
  })
})

describe('brand files', () => {
  it('has every icon the page links to', () => {
    const html = read('index.html')
    const links = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="\/([^"]+)"/g)].map((m) => m[1] ?? '')
    expect(links).toEqual(['favicon.svg', 'apple-touch-icon.png'])
    for (const file of links) expect(existsSync(resolve(root, 'public', file)), file).toBe(true)
    expect(html).toContain('<meta name="theme-color" content="#24204f" />')
  })

  it('has every asset the brand document lists', () => {
    const doc = read('docs/brand/BRAND_IDENTITY.md')
    const files = [...doc.matchAll(/`((?:public|docs\/brand)\/[\w.-]+\.(?:svg|png))`/g)].map((m) => m[1] ?? '')
    expect(files.length).toBeGreaterThan(8)
    for (const file of files) expect(existsSync(resolve(root, file)), file).toBe(true)
  })
})
