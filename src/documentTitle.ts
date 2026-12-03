import { getLocalizedExperiment } from '@/i18n/home-catalog'
import type { Locale } from '@/i18n/locales'
import { experimentPages } from '@/modules'

const BRAND = 'Quantum Mechanics'

/**
 * The browser-tab title for a path in one language. Experiment pages use their
 * title from the localized catalogue, so the tab always matches the home page;
 * every other page shows the brand.
 */
export function documentTitle(path: string, locale: Locale): string {
  const experiment = experimentPages(true).find((e) => e.path === path)
  return experiment ? `${getLocalizedExperiment(experiment, locale).title} · ${BRAND}` : BRAND
}
