import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * House rules that Physica's reviews kept having to restore (CLAUDE.md). They
 * are tests here from the first commit, so a break fails in CI instead of
 * reaching learners.
 */
const SRC = __dirname
function files(dir: string, ext: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path, ext)
    return path.endsWith(ext) ? [path] : []
  })
}
const rel = (path: string) => relative(SRC, path).split('\\').join('/')
const read = (path: string) => readFileSync(path, 'utf8')
const template = (source: string) => source.slice(source.indexOf('<template>'))
const vueFiles = files(SRC, '.vue')

describe('translation', () => {
  it('formats numbers a learner reads in the active language: no toFixed inside template text', () => {
    // fixed() and formatNumber() follow the language (0.93, 0,93); toFixed always writes 0.93.
    // Attribute bindings such as SVG coordinates are not text, so only {{ }} interpolations are checked.
    const offenders = vueFiles
      .filter((path) => [...template(read(path)).matchAll(/\{\{([\s\S]*?)\}\}/g)].some((m) => /\.toFixed\(|toLocaleString\(/.test(m[1] ?? '')))
      .map(rel)
    expect(offenders).toEqual([])
  })

  it('keeps inline language checks and per-language objects out of components (text goes in messages.ts or a tested copy file)', () => {
    const INLINE_LANGUAGE = /locale(\.value)?\s*===\s*'(en|id|ja)'|\{\s*en:\s*['{]/
    expect(vueFiles.filter((path) => INLINE_LANGUAGE.test(read(path))).map(rel)).toEqual([])
  })

  it('never joins translated text with English words in an accessible label', () => {
    // A label such as `${t('a')} against ${t('b')}` reads as mixed languages; use a message template instead.
    const offenders = vueFiles.filter((path) => /:(aria-label|title|alt)="`[^"]*\b(against|versus|and|of|with)\b[^"]*`"/.test(read(path))).map(rel)
    expect(offenders).toEqual([])
  })
})

describe('randomness', () => {
  it('draws random numbers only from the seeded generator, so every run can be replayed', () => {
    // The engine's freshSeed() is the one place a seed comes from the platform (architecture.test.ts).
    const sources = [...files(SRC, '.vue'), ...files(SRC, '.ts').filter((path) => !path.includes(`${join('src', 'physics')}`) && !path.endsWith('.test.ts'))]
    expect(sources.filter((path) => /Math\.random/.test(read(path))).map(rel)).toEqual([])
  })
})

describe('experiment results', () => {
  it('says on every experiment page what kind of result it shows', () => {
    const pages = files(join(SRC, 'experiments'), 'View.vue')
    expect(pages.length).toBeGreaterThan(0)
    expect(pages.filter((path) => !/<ResultKind kind="(published|exact|numerical|simulated)"/.test(read(path))).map(rel)).toEqual([])
  })
})
