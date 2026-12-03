/**
 * Mathematical levels. The phenomenon and the experiment stay the same at
 * every level; a higher level adds mathematics, questions and problems, and
 * never hides a topic (docs/product/PRODUCT_VISION.md, principle 4).
 */

export type Level = 'beginner' | 'intermediate' | 'advanced'

export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced']

const ORDER: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 }

/** True when `level` is at least `minimum`. */
export function atLeast(level: Level, minimum: Level): boolean {
  return ORDER[level] >= ORDER[minimum]
}

export function isLevel(value: unknown): value is Level {
  return value === 'beginner' || value === 'intermediate' || value === 'advanced'
}
