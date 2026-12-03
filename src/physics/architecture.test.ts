import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// The engine must stay independent of the interface so the same models can
// drive any view. tsconfig.physics.json already rejects DOM access; this test
// rejects imports of anything outside src/physics (Vue, KaTeX, app code).
describe('quantum engine architecture', () => {
  const dir = dirname(fileURLToPath(import.meta.url))
  const sources = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))

  it.each(sources)('%s imports only other engine modules', (file) => {
    const code = readFileSync(join(dir, file), 'utf8')
    const specifiers = [...code.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)].map((m) => m[1])
    for (const specifier of specifiers) expect(specifier).toMatch(/^\.\/[\w-]+$/)
  })

  it('never uses Math.random for physics: runs are seeded (safeguard 8)', () => {
    for (const file of sources) {
      const code = readFileSync(join(dir, file), 'utf8')
      // random.ts may offer Math.random only as the default source of a fresh seed.
      const uses = [...code.matchAll(/Math\.random/g)].length
      expect(uses, file).toBe(file === 'random.ts' ? 1 : 0)
    }
  })
})
