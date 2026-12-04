import {
  cardCorrelations, chsh, correlationsAt, hiddenDirectionCorrelation, sampleHiddenDirection, sampleSinglet, singletCorrelation,
  type AnswerCard, type Correlations, type Random, type Sign,
} from '@/physics'

/**
 * The Bell test page’s model (src/physics/bell.ts). A source sends pairs of
 * spin-½ particles, one to Alice and one to Bob. For each pair, each of them
 * picks one of two analyser settings at random, as in a real Bell test, and
 * records +1 (up) or −1 (down). Three sources:
 *
 * - entangled: the singlet, outcomes drawn from the joint Born probabilities;
 * - direction: a local model, each pair sharing a random hidden direction;
 * - cards: a local model, each pair carrying the answer card the learner
 *   writes. The source flips every answer on the card, on both sides, at
 *   random for each pair, so each side alone sees a fair coin, as with the
 *   singlet; the products, and so the correlations, are unchanged.
 *
 * Every random choice comes from the page’s seeded generator. Angles are in
 * degrees, from z.
 */
export type Source = 'entangled' | 'direction' | 'cards'
export const SOURCES: readonly Source[] = ['entangled', 'direction', 'cards']
export const isSource = (value: unknown): value is Source => typeof value === 'string' && (SOURCES as readonly string[]).includes(value)

/** Each analyser angle, degrees. */
export const ANGLE = { min: 0, max: 180, step: 15 } as const

/** Alice’s two settings [a, a′] and Bob’s two [b, b′], degrees. */
export interface Angles {
  readonly alice: readonly [number, number]
  readonly bob: readonly [number, number]
}

/** The angles at which the singlet reaches |S| = 2√2. */
export const BEST_ANGLES: Angles = { alice: [0, 90], bob: [45, 135] }
export const DEFAULT_CARD: AnswerCard = { alice: [1, 1], bob: [-1, -1] }
export const DEFAULTS = { source: 'entangled' as Source, angles: BEST_ANGLES, card: DEFAULT_CARD }

/** A card as four letters for a link: u for up, d for down, in the order a, a′, b, b′. */
export const cardToText = (card: AnswerCard) => [...card.alice, ...card.bob].map((s) => (s === 1 ? 'u' : 'd')).join('')
export function cardFromText(value: unknown): AnswerCard | null {
  if (typeof value !== 'string' || !/^[ud]{4}$/.test(value)) return null
  const s = [...value].map((c) => (c === 'u' ? 1 : -1) as Sign)
  return { alice: [s[0]!, s[1]!], bob: [s[2]!, s[3]!] }
}

/** One pair: which setting each side picked (0 for a or b, 1 for a′ or b′), and the two outcomes. */
export interface Pair {
  readonly alice: 0 | 1
  readonly bob: 0 | 1
  readonly x: Sign
  readonly y: Sign
}

/** One press of a Send button: pairs, all with one source, one set of angles and, for cards, one card. */
export interface PairRun {
  readonly source: Source
  readonly angles: Angles
  readonly card: AnswerCard
  readonly pairs: readonly Pair[]
}

/** The learner showed the published loophole-free Bell test (published.ts). */
export interface PublishedLook {
  readonly published: 'hensen'
}

/** Everything the learner has done: runs of pairs, and a look at the published measurement. */
export type Look = PairRun | PublishedLook
export const isRun = (look: Look): look is PairRun => !('published' in look)

const radians = (degrees: number) => (degrees * Math.PI) / 180

/** Send `count` pairs. */
export function sendPairs(source: Source, angles: Angles, card: AnswerCard, count: number, random: Random): PairRun {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Send a positive whole number of pairs.')
  const pairs: Pair[] = []
  for (let n = 0; n < count; n++) {
    const alice: 0 | 1 = random.next() < 0.5 ? 0 : 1
    const bob: 0 | 1 = random.next() < 0.5 ? 0 : 1
    const a = radians(angles.alice[alice])
    const b = radians(angles.bob[bob])
    let outcomes: readonly [Sign, Sign]
    if (source === 'entangled') outcomes = sampleSinglet(a, b, random)
    else if (source === 'direction') outcomes = sampleHiddenDirection(a, b, random)
    else {
      const flip: Sign = random.next() < 0.5 ? 1 : -1
      outcomes = [(card.alice[alice] * flip) as Sign, (card.bob[bob] * flip) as Sign]
    }
    pairs.push({ alice, bob, x: outcomes[0], y: outcomes[1] })
  }
  return { source, angles, card, pairs }
}

const sameAngles = (p: Angles, q: Angles) => p.alice[0] === q.alice[0] && p.alice[1] === q.alice[1] && p.bob[0] === q.bob[0] && p.bob[1] === q.bob[1]
const sameCard = (p: AnswerCard, q: AnswerCard) => cardToText(p) === cardToText(q)
/** True when two runs used the same source and settings: the card matters only for the cards source. */
export const sameSetup = (r: Pick<PairRun, 'source' | 'angles' | 'card'>, s: Pick<PairRun, 'source' | 'angles' | 'card'>) =>
  r.source === s.source && sameAngles(r.angles, s.angles) && (r.source !== 'cards' || sameCard(r.card, s.card))

/** The four combinations of settings, in the order (a, b), (a, b′), (a′, b), (a′, b′). */
export const COMBINATIONS = [[0, 0], [0, 1], [1, 0], [1, 1]] as const

export interface Tally {
  /** Pairs with this combination of settings. */
  readonly pairs: number
  /** Of those, how many gave the same outcome on both sides. */
  readonly same: number
}

/** Pairs and same outcomes for each combination of settings. */
export function tally(pairs: readonly Pair[]): readonly [Tally, Tally, Tally, Tally] {
  return COMBINATIONS.map(([i, j]) => {
    let n = 0
    let same = 0
    for (const p of pairs) if (p.alice === i && p.bob === j) {
      n++
      if (p.x === p.y) same++
    }
    return { pairs: n, same }
  }) as unknown as readonly [Tally, Tally, Tally, Tally]
}

/** The measured correlation, (same − opposite)/pairs, or null with no pairs. */
export const measuredCorrelation = (t: Tally) => (t.pairs ? (2 * t.same - t.pairs) / t.pairs : null)

/** S from four tallies, or null until every combination has a pair. */
export function measuredS(tallies: readonly Tally[]): number | null {
  const e = tallies.map(measuredCorrelation)
  return e.every((v) => v !== null) ? chsh(e as unknown as Correlations) : null
}

/** The model’s correlations for a source and settings. */
export function modelCorrelations(source: Source, angles: Angles, card: AnswerCard): Correlations {
  const alice = [radians(angles.alice[0]), radians(angles.alice[1])] as const
  const bob = [radians(angles.bob[0]), radians(angles.bob[1])] as const
  if (source === 'entangled') return correlationsAt(singletCorrelation, alice, bob)
  if (source === 'direction') return correlationsAt(hiddenDirectionCorrelation, alice, bob)
  return cardCorrelations(card)
}

export const modelS = (source: Source, angles: Angles, card: AnswerCard) => chsh(modelCorrelations(source, angles, card))

/**
 * The spread of a measured S, √(Σ (1 − E²)/n): each correlation from n pairs
 * has variance (1 − E²)/n, and the four are independent.
 */
export function spreadOfS(correlations: Correlations, tallies: readonly Tally[]): number | null {
  if (tallies.some((t) => t.pairs === 0)) return null
  return Math.sqrt(correlations.reduce((sum, e, k) => sum + (1 - e * e) / tallies[k]!.pairs, 0))
}
