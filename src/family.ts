import type { Locale } from '@/i18n/locales'

/**
 * The sister apps (docs/product/FAMILY.md). Links to them are plain: no
 * tracking parameters. Glass Qubit reads a `lang` parameter, so its link opens
 * in the language the learner is already reading; Physica does not read one,
 * so its link has none.
 */
export const SISTER_APPS = {
  physica: { name: 'Physica', url: 'https://bowo-prasetyo.github.io/physics-lab/', readsLanguage: false },
  glassQubit: { name: 'Glass Qubit', url: 'https://bowo-prasetyo.github.io/quantum-lab/', readsLanguage: true },
} as const

export type SisterApp = keyof typeof SISTER_APPS

export function sisterAppUrl(app: SisterApp, locale: Locale): string {
  const { url, readsLanguage } = SISTER_APPS[app]
  return readsLanguage ? `${url}?lang=${locale}` : url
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
 * with no tracking parameters. The page is in English only, so its link
 * carries no language.
 */
export const INSTRUMENTS = { name: 'Instruments', url: 'https://bowo-prasetyo.github.io/projects/' } as const
