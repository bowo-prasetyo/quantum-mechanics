/**
 * The words a formula may hold: unit symbols, abbreviations and operator
 * names that Indonesian and Japanese texts also write unchanged. Shared by
 * `formula-notation.test.ts`, which reads every TeX formula in the source, and
 * the runtime localization audit, which reads the formulas KaTeX draws.
 * Formulas hold symbols, not words (docs/product/FAMILY.md, principle 6).
 */
/** SI and CGS unit symbols; statV is the statvolt, esu the electrostatic unit of charge. */
export const UNIT_SYMBOLS: ReadonlySet<string> = new Set(['nm', 'pm', 'mm', 'fs', 'eV', 'kg', 'kW', 'Hz', 'rad', 'erg', 'esu', 'statV'])
/** Standard abbreviations. None yet. */
export const ABBREVIATIONS: ReadonlySet<string> = new Set<string>([])
/** Named mathematical functions: the sinc function, the complementary error function, the real part. */
export const OPERATORS: ReadonlySet<string> = new Set(['sinc', 'erfc', 'Re'])

/** True when a word may appear in a formula. A single letter is a symbol and always may. */
export function isFormulaWord(word: string): boolean {
  return word.length === 1 || UNIT_SYMBOLS.has(word) || ABBREVIATIONS.has(word) || OPERATORS.has(word)
}
