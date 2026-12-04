// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { IMPLEMENTED_EXPERIMENTS, MODULES } from '@/modules'
import { router } from '@/router'

/** The catalogue and the router agree: every built experiment has a page at its path, and nothing planned has one. */
describe('routes', () => {
  it('give every built experiment a page at the path modules.ts names', () => {
    expect(IMPLEMENTED_EXPERIMENTS.map((e) => e.id)).toEqual(['photoelectric', 'blackbody', 'double-slit', 'wave-packet', 'particle-in-a-box', 'tunnelling', 'harmonic-oscillator', 'measurement-uncertainty', 'stern-gerlach', 'bell-test'])
    for (const experiment of IMPLEMENTED_EXPERIMENTS) {
      const route = router.resolve(experiment.path)
      expect(route.name, experiment.path).toBe(experiment.id)
      expect(route.matched.at(-1)?.components?.default, experiment.path).toBeDefined()
    }
  })

  it('send planned experiments, which have no path, nowhere but home', () => {
    const planned = MODULES.flatMap((m) => m.experiments).filter((e) => !e.path)
    expect(planned.length).toBeGreaterThan(0)
    for (const experiment of planned) expect(router.getRoutes().some((r) => r.name === experiment.id), experiment.id).toBe(false)
  })
})
