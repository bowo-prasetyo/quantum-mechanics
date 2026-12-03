/**
 * The finite square well: V = 0 for |x| < a and V = V₀ outside, in units
 * where the half-width a = 1 and energies are in ħ²/(2ma²). Then ξ = x/a, an
 * energy E is z² with z = ka, and the well's depth is z₀² with
 * z₀ = a√(2mV₀)/ħ. Beyond the walls a bound state decays as e^(−κ(|ξ| − 1)),
 * with κa = √(z₀² − z²).
 *
 * The bound states alternate in parity. State n (n = 1, 2, …) has its z in
 * ((n − 1)π/2, nπ/2) and exists only if (n − 1)π/2 < z₀; its z solves
 *   even (n odd):  z sin z − √(z₀² − z²) cos z = 0,
 *   odd (n even):  z cos z + √(z₀² − z²) sin z = 0,
 * the matching of ψ and ψ′ at the wall written without the poles of tan z.
 * Each has exactly one root in its interval, found by bisection to machine
 * precision, so the states are exact solutions of the model.
 * As z₀ → ∞, z → nπ/2: the infinite well of width 2a.
 */

function assertDepth(z0: number): void {
  if (!(z0 > 0) || !Number.isFinite(z0)) throw new RangeError('The well’s strength z₀ must be positive and finite.')
}

/** The number of bound states, ⌈2z₀/π⌉: at least one, however shallow the well. */
export function finiteWellBoundStateCount(z0: number): number {
  assertDepth(z0)
  return Math.ceil((2 * z0) / Math.PI)
}

const matching = (n: number, z0: number, z: number) => {
  const outside = Math.sqrt(Math.max(0, z0 * z0 - z * z))
  return n % 2 === 1 ? z * Math.sin(z) - outside * Math.cos(z) : z * Math.cos(z) + outside * Math.sin(z)
}

/** z = ka of bound state n, or null if the well holds fewer than n states. */
export function finiteWellRoot(n: number, z0: number): number | null {
  assertDepth(z0)
  if (!Number.isInteger(n) || n < 1) throw new RangeError('The state number n must be a whole number from 1.')
  if (n > finiteWellBoundStateCount(z0)) return null
  let low = ((n - 1) * Math.PI) / 2
  let high = Math.min((n * Math.PI) / 2, z0)
  let fLow = matching(n, z0, low)
  for (let i = 0; i < 200 && high - low > 1e-15 * high; i++) {
    const mid = (low + high) / 2
    const fMid = matching(n, z0, mid)
    if (fMid === 0) return mid
    if (Math.sign(fMid) === Math.sign(fLow)) {
      low = mid
      fLow = fMid
    } else high = mid
  }
  return (low + high) / 2
}

/** The energy of state n in units of ħ²/(2ma²), z², or null if it is not bound. */
export function finiteWellEnergy(n: number, z0: number): number | null {
  const z = finiteWellRoot(n, z0)
  return z === null ? null : z * z
}

type Parts = { z: number; kappa: number; even: boolean; edge: number; inside: number; outside: number; scale: number }
/** Recently used states, so that drawing a curve solves for each root once. */
const cache = new Map<string, Parts>()

function parts(n: number, z0: number): Parts {
  const key = `${n}:${z0}`
  const hit = cache.get(key)
  if (hit) return hit
  const z = finiteWellRoot(n, z0)
  if (z === null) throw new RangeError(`A well with z₀ = ${z0} holds no state n = ${n}.`)
  const kappa = Math.sqrt(z0 * z0 - z * z)
  const even = n % 2 === 1
  const edge = even ? Math.cos(z) : Math.sin(z)
  // ∫|ψ|² dξ before normalising: inside, ∫cos² or ∫sin² of zξ over (−1, 1); outside, 2 edge²/(2κ).
  const inside = even ? 1 + Math.sin(2 * z) / (2 * z) : 1 - Math.sin(2 * z) / (2 * z)
  const outside = (edge * edge) / kappa
  const result = { z, kappa, even, edge, inside, outside, scale: 1 / Math.sqrt(inside + outside) }
  if (cache.size > 256) cache.clear()
  cache.set(key, result)
  return result
}

/** ψₙ(ξ), real and normalised so that ∫|ψ|² dξ = 1, with ξ = x/a measured from the centre. */
export function finiteWellState(n: number, z0: number, xi: number): number {
  const { z, kappa, even, edge, scale } = parts(n, z0)
  const r = Math.abs(xi)
  if (r <= 1) return scale * (even ? Math.cos(z * xi) : Math.sin(z * xi))
  const tail = scale * edge * Math.exp(-kappa * (r - 1))
  return even || xi > 0 ? tail : -tail
}

/** The probability of finding state n beyond the walls, |ξ| > 1, where its energy is below V₀. */
export function finiteWellOutsideProbability(n: number, z0: number): number {
  const { inside, outside } = parts(n, z0)
  return outside / (inside + outside)
}

/** The decay constant κa = √(z₀² − z²) of state n beyond the walls. */
export function finiteWellDecay(n: number, z0: number): number {
  return parts(n, z0).kappa
}

/**
 * ⟨1|ξ|2⟩, the overlap that makes an equal superposition of the two lowest
 * states swing: ⟨ξ⟩(t) = ⟨1|ξ|2⟩ cos((E₂ − E₁)t/ħ). Evaluated in closed form
 * inside the well and on each tail.
 */
export function finiteWellDipole(z0: number): number {
  const one = parts(1, z0)
  const two = parts(2, z0)
  // Inside: 2 ∫₀¹ ξ cos(z₁ξ) sin(z₂ξ) dξ = ∫₀¹ ξ [sin((z₂+z₁)ξ) + sin((z₂−z₁)ξ)] dξ.
  const g = (q: number) => (Math.sin(q) - q * Math.cos(q)) / (q * q)
  const inside = g(two.z + one.z) + g(two.z - one.z)
  // Outside, both tails together: 2 ∫₁^∞ ξ c₁ s₂ e^(−(κ₁+κ₂)(ξ−1)) dξ = 2 c₁ s₂ (1/K + 1/K²).
  const K = one.kappa + two.kappa
  const outside = 2 * one.edge * two.edge * (1 / K + 1 / (K * K))
  return one.scale * two.scale * (inside + outside)
}
