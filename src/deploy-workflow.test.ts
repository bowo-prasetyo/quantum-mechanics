import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** The published site: built from main on every merge, with the same checks as CI, and never with the template. */
// Comments are dropped: only the steps decide what is built.
const workflow = readFileSync(join(__dirname, '..', '.github', 'workflows', 'deploy.yml'), 'utf8').replace(/^\s*#.*$/gm, '')

describe('GitHub Pages deployment', () => {
  it('publishes on every merge to main, and can be re-run by hand', () => {
    expect(workflow).toMatch(/on:\s*\n\s+push:\s*\n\s+branches: \[main\]/)
    expect(workflow).toContain('workflow_dispatch:')
  })

  it('runs the same checks as CI before it publishes', () => {
    for (const step of ['npm test', 'npm run audit:localization', 'npm run audit:localization:runtime', 'npm run build']) expect(workflow).toContain(`run: ${step}`)
  })

  it('never builds the template experiment into the published site', () => {
    expect(workflow).not.toContain('VITE_TEMPLATE')
  })
})
