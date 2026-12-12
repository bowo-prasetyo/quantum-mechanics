import { pageAddress, pageAlternates } from '@/addresses'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import type { Locale } from '@/i18n/locales'
import { translate } from '@/i18n/messages'
import { experimentPages } from '@/modules'

const BRAND = 'Quantica'

const experimentAt = (path: string) => experimentPages(true).find((e) => e.path === path)

/**
 * The browser-tab title for a path in one language. Experiment pages use their
 * title from the localized catalogue, so the tab always matches the home page;
 * every other page shows the brand.
 */
export function documentTitle(path: string, locale: Locale): string {
  const experiment = experimentAt(path)
  return experiment ? `${getLocalizedExperiment(experiment, locale).title} · ${BRAND}` : BRAND
}

/**
 * The description search engines show for a path in one language: an
 * experiment's summary from the localized catalogue, else Quantica's.
 */
export function pageDescription(path: string, locale: Locale): string {
  const experiment = experimentAt(path)
  return experiment ? getLocalizedExperiment(experiment, locale).summary : translate(locale, 'meta.description')
}

/**
 * The page's head, as the build writes it into each page (scripts/prerender.mjs)
 * and as the app keeps it while the learner moves between pages: title,
 * description, the page's own address (canonical) and its address in every
 * language (hreflang). `language` is the one the address names, or null at
 * the default address.
 */
export function documentHead(path: string, locale: Locale, language: Locale | null) {
  return {
    title: documentTitle(path, locale),
    description: pageDescription(path, locale),
    canonical: pageAddress(path, language),
    alternates: pageAlternates(path),
  }
}

/** Write the head into the document, adding the address links the first time. */
export function applyDocumentHead(document: Document, head: ReturnType<typeof documentHead>): void {
  document.title = head.title
  headElement(document, 'meta[name="description"]', 'meta', { name: 'description' }).setAttribute('content', head.description)
  headElement(document, 'link[rel="canonical"]', 'link', { rel: 'canonical' }).setAttribute('href', head.canonical)
  for (const { hreflang, href } of head.alternates) {
    headElement(document, `link[rel="alternate"][hreflang="${hreflang}"]`, 'link', { rel: 'alternate', hreflang }).setAttribute('href', href)
  }
}

function headElement(document: Document, selector: string, tag: string, attributes: Record<string, string>): Element {
  const existing = document.head.querySelector(selector)
  if (existing) return existing
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  document.head.append(element)
  return element
}
