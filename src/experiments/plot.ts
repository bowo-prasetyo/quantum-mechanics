/**
 * Small helpers for the experiment pages' SVG plots: a linear scale and a
 * polyline path. Coordinates are SVG user units, not text a learner reads, so
 * they use toFixed; tick labels go through the language-aware formatters.
 */

export interface Scale {
  (value: number): number
  readonly domain: readonly [number, number]
}

/** A linear map from [d0, d1] to [r0, r1]. */
export function linearScale(domain: readonly [number, number], range: readonly [number, number]): Scale {
  const [d0, d1] = domain
  const [r0, r1] = range
  if (d1 === d0) throw new RangeError('A scale needs a domain of positive length.')
  const scale = ((value: number) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)) as Scale
  return Object.assign(scale, { domain })
}

/** An SVG path through the points, in order. Points that are not finite break the line. */
export function linePath(points: readonly (readonly [number, number])[], x: Scale, y: Scale): string {
  let path = ''
  let pen = false
  for (const [px, py] of points) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) {
      pen = false
      continue
    }
    path += `${pen ? 'L' : 'M'}${x(px).toFixed(1)} ${y(py).toFixed(1)}`
    pen = true
  }
  return path
}

/** An SVG path for the area between a curve and y = 0. */
export function areaPath(points: readonly (readonly [number, number])[], x: Scale, y: Scale): string {
  if (points.length < 2) return ''
  const first = points[0]!
  const last = points[points.length - 1]!
  return `${linePath(points, x, y)}L${x(last[0]).toFixed(1)} ${y(0).toFixed(1)}L${x(first[0]).toFixed(1)} ${y(0).toFixed(1)}Z`
}

/** Evenly spaced values from `from` to `to`, both included. */
export function ticks(from: number, to: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1))
}
