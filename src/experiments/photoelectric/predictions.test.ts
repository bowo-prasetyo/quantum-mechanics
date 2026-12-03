import { describe, expect, it } from 'vitest'
import { BRIGHTNESS, WAVELENGTH, WORK_FUNCTION, displayColour, emissionFor, type LightView, type Look } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const view = (wavelength: number, brightness: number, workFunction: number = SETTINGS.surface): LightView => ({ wavelength, brightness, workFunction })
const onStep = (value: number, range: { min: number; step: number }) => Math.abs(Math.round((value - range.min) / range.step) * range.step + range.min - value) < 1e-9

describe('photoelectric predictions', () => {
  it('ask for settings on the sliders’ steps', () => {
    for (const w of [SETTINGS.violet, SETTINGS.red]) expect(onStep(w, WAVELENGTH)).toBe(true)
    for (const b of [SETTINGS.dim, SETTINGS.bright, SETTINGS.before, SETTINGS.after]) expect(onStep(b, BRIGHTNESS)).toBe(true)
    expect(onStep(SETTINGS.surface, WORK_FUNCTION)).toBe(true)
  })

  it('test what they claim: dim violet ejects electrons from the 2.3 eV surface, bright red does not', () => {
    expect(emissionFor(view(SETTINGS.violet, SETTINGS.dim)).maxKinetic).toBeCloseTo(3.0996 - 2.3, 3)
    expect(emissionFor(view(SETTINGS.violet, SETTINGS.dim)).rate).toBe(SETTINGS.dim)
    expect(emissionFor(view(SETTINGS.red, SETTINGS.bright)).maxKinetic).toBeNull()
    expect(emissionFor(view(SETTINGS.red, SETTINGS.bright)).rate).toBe(0)
    const before = emissionFor(view(SETTINGS.violet, SETTINGS.before))
    const after = emissionFor(view(SETTINGS.violet, SETTINGS.after))
    expect(after.rate).toBe(2 * before.rate)
    expect(after.maxKinetic).toBe(before.maxKinetic)
  })

  it('decide the colour prediction only when both lights have been tried on the 2.3 eV surface', () => {
    const colour = prediction('colour')
    expect(colour.evidence([view(400, 10)])).toEqual({ kind: 'none' })
    expect(colour.evidence([view(400, 10, 3), view(650, 100, 3)])).toEqual({ kind: 'none' })
    expect(colour.evidence([view(400, 10), view(500, 50), view(650, 100)])).toEqual({ kind: 'decided' })
    expect(colour.hint?.([view(650, 100, 3), view(500, 100, 3)])).toMatch(/^Set the work function/)
    expect(colour.hint?.([view(650, 100), view(500, 100)])).toMatch(/^Now try 400 nm/)
  })

  it('decide the intensity prediction only with electrons leaving at both brightnesses on one surface', () => {
    const intensity = prediction('intensity')
    expect(intensity.evidence([view(400, 40, 3.5), view(400, 80, 3.5)])).toEqual({ kind: 'none' })
    expect(intensity.hint?.([view(400, 40, 3.5)])).toMatch(/^At 400 nm no electrons leave/)
    expect(intensity.evidence([view(400, 40), view(400, 80, 2.5)])).toEqual({ kind: 'none' })
    expect(intensity.evidence([view(400, 40), view(400, 80)])).toEqual({ kind: 'decided' })
  })

  it('decide the slope prediction with two emitting frequencies on each of two surfaces', () => {
    const slope = prediction('slope')
    expect(slope.evidence([view(300, 50), view(400, 50)])).toEqual({ kind: 'none' })
    expect(slope.hint?.([view(300, 50), view(400, 50)])).toMatch(/^Now change the work function/)
    expect(slope.evidence([view(300, 50), view(400, 50), view(300, 50, 3), view(350, 50, 3)])).toEqual({ kind: 'decided' })
    // A frequency below threshold is not a point on the line.
    expect(slope.evidence([view(300, 50), view(400, 50), view(300, 50, 3), view(700, 50, 3)])).toEqual({ kind: 'none' })
  })

  it('decide the Millikan prediction only when his measurements are shown, and leave the others to the model', () => {
    const millikan = prediction('millikan')
    const shown: Look = { published: true }
    expect(millikan.minLevel).toBe('intermediate')
    expect(millikan.evidence([view(400, 10), view(650, 100)])).toEqual({ kind: 'none' })
    expect(millikan.evidence([view(400, 10), shown])).toEqual({ kind: 'decided' })
    expect(prediction('colour').evidence([shown])).toEqual({ kind: 'none' })
    expect(prediction('slope').evidence([shown, view(300, 50), view(400, 50)])).toEqual({ kind: 'none' })
    expect(prediction('colour').hint?.([shown, view(650, 100)])).toBeNull()
  })

  it('colour the lamp only for visible light', () => {
    expect(displayColour(650)).toMatch(/^rgb\(/)
    expect(displayColour(300)).toBeNull()
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
