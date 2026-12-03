import type { Locale } from '@/i18n/locales'

/**
 * A page's Indonesian and Japanese text, keyed by the English. Each
 * experiment's copy.ts builds its localizer here; its copy.test.ts checks with
 * copy-check.ts that every string the page shows has an entry and no entry is
 * stale.
 */
export type CopyDictionary = Record<string, readonly [id: string, ja: string]>

export function createLocalizer(copy: CopyDictionary): { strings: readonly string[]; localize: (value: string, locale: Locale) => string } {
  return {
    strings: Object.keys(copy),
    localize: (value, locale) => {
      if (locale === 'en') return value
      const entry = copy[value]
      if (!entry) return value
      return locale === 'id' ? entry[0] : entry[1]
    },
  }
}
