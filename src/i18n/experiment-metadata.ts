import { TEMPLATE_EXPERIMENT } from '@/modules'
import { getLocalizedModules } from './home-catalog'
import type { Locale } from './locales'
import { format, translate } from './messages'

/**
 * The line above an experiment's title: its module, from the localized
 * catalogue, so the page always agrees with the home page. The template says
 * instead that it is for authors.
 */
export function experimentEyebrow(path: string, locale: Locale): string {
  if (path === TEMPLATE_EXPERIMENT.path) return translate(locale, 'experiment.eyebrow.template')
  const module = getLocalizedModules(locale).find((entry) => entry.experiments.some((experiment) => experiment.path === path))
  return module ? format(locale, 'experiment.eyebrow.module', { number: module.number, title: module.title }) : ''
}

/** The experiment after this one in catalogue order, with its title in the learner's language, or null at the end. */
export function nextExperiment(path: string, locale: Locale): { path: string; title: string } | null {
  const built = getLocalizedModules(locale).flatMap((module) => module.experiments.flatMap((experiment) => (experiment.path ? [{ path: experiment.path, title: experiment.title }] : [])))
  const index = built.findIndex((experiment) => experiment.path === path)
  return index >= 0 ? built[index + 1] ?? null : null
}
