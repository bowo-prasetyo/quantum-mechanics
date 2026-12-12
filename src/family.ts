import type { Locale } from '@/i18n/locales'

/**
 * The sister apps (docs/product/FAMILY.md). Links to them are plain: no
 * tracking parameters, only the learner's language. All three apps read
 * `?lang=` (FAMILY.md, principle 6), so the other app opens in the language
 * the learner is already reading.
 */
export const SISTER_APPS = {
  physica: { name: 'Physica', url: 'https://bowo-prasetyo.github.io/physics-lab/' },
  glassQubit: { name: 'Glass Qubit', url: 'https://bowo-prasetyo.github.io/quantum-lab/' },
} as const

export type SisterApp = keyof typeof SISTER_APPS

export function sisterAppUrl(app: SisterApp, locale: Locale): string {
  return `${SISTER_APPS[app].url}?lang=${locale}`
}

/**
 * The Glass Qubit lessons Quantica's content bridges point to (FAMILY.md, "How
 * they connect"): where an idea continues as quantum computing. Glass Qubit's
 * lesson addresses are #/lessons/<id>; tests/family.test.js there checks these
 * ids still name lessons.
 */
export type GlassQubitLesson = 'bloch-sphere' | 'bell-pair' | 'correlation-vs-entanglement'

/** One Glass Qubit lesson, in the learner's language. */
export function glassQubitLessonUrl(lesson: GlassQubitLesson, locale: Locale): string {
  return `${sisterAppUrl('glassQubit', locale)}#/lessons/${lesson}`
}

/**
 * Instruments, the page that lists all the product owner's apps
 * (docs/product/FAMILY.md, "How they connect"). Linked once, from the footer,
 * with no tracking or query parameters. The page has an address in each of
 * Quantica's languages, so the link opens it in the learner's language.
 */
export const INSTRUMENTS = { name: 'Instruments', url: 'https://bowo-prasetyo.github.io/projects/' } as const

/** Where Instruments is in each language: a folder under its English address. */
const INSTRUMENTS_FOLDER: Record<Locale, string> = { en: '', id: 'id/', ja: 'ja/' }

/** Instruments, in the learner's language. */
export function instrumentsUrl(locale: Locale): string {
  return INSTRUMENTS.url + INSTRUMENTS_FOLDER[locale]
}
