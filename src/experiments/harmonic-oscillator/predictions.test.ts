import { describe, expect, it } from 'vitest'
import { STIFFNESS, levelEnergy, period, quantum, type OscillatorView } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const view = (state: OscillatorView['state'], stiffness = 1, played = 0, advanced = false): OscillatorView => ({ state, stiffness, played, advanced })

describe('harmonic-oscillator predictions', () => {
  it('ask for stiffnesses on the slider’s steps', () => {
    for (const k of Object.values(SETTINGS)) expect((k - STIFFNESS.min) % STIFFNESS.step).toBe(0)
  })

  it('decide the spacing once n = 0 to 3 have been seen with one stiffness', () => {
    const spacing = prediction('spacing')
    expect(spacing.evidence([view(0), view(1), view(2)])).toEqual({ kind: 'none' })
    expect(spacing.evidence([view(0), view(1), view(2), view(3, 2)])).toEqual({ kind: 'none' })
    expect(spacing.hint?.([view(0), view(1), view(2), view(3, 2)])).toBe('Look at n = 0, 1, 2 and 3 with the same stiffness, and compare the energies.')
    expect(spacing.evidence([view(3), view(0), view(2), view(1)])).toEqual({ kind: 'decided' })
  })

  it('decide the stiffer spring only with single states at 1 and 4 eV/nm²', () => {
    const stiffer = prediction('stiffer')
    expect(stiffer.evidence([view(0, 1), view('coherent', 4)])).toEqual({ kind: 'none' })
    expect(stiffer.hint?.([view(0, 1), view('coherent', 4)])).toBe('Now set the stiffness to 4 eV/nm² and compare the energies.')
    expect(stiffer.evidence([view(2, 1), view(2, 4)])).toEqual({ kind: 'decided' })
  })

  it('decide the swing after a full period of the coherent state, and the turning points only with Advanced readouts', () => {
    const swing = prediction('swing')
    expect(swing.evidence([view('coherent', 1, 0.9 * period(1))])).toEqual({ kind: 'none' })
    expect(swing.evidence([view('coherent', 1, period(1))])).toEqual({ kind: 'decided' })
    expect(swing.hint?.([view('mix', 1, 3)])).toBe('Choose the coherent state and play time to test this prediction.')
    const beyond = prediction('beyond')
    expect(beyond.evidence([view(0)])).toEqual({ kind: 'none' })
    expect(beyond.evidence([view(0, 1, 0, true)])).toEqual({ kind: 'decided' })
  })

  it('give no hint before the learner has done anything', () => {
    for (const p of PREDICTIONS) expect(p.hint?.([view(0)]) ?? null, p.id).toBeNull()
  })

  it('quote numbers the model gives', () => {
    const stiffer = prediction('stiffer').explanation
    expect(stiffer).toContain(`${quantum(1).toFixed(3)} eV to ${quantum(4).toFixed(3)} eV`)
    expect(levelEnergy(0, 1)).toBeCloseTo(quantum(1) / 2, 12)
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id)).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
