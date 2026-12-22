/**
 * The four kinds of statement in every Meaning section (vision principle 6).
 *
 * Each experiment's meaning.ts lists its statements in English, marked with
 * their kind; the page renders them with MeaningStatements.vue and translates
 * them through its copy.ts. An observation also says where it was made, in the
 * page's model or in a laboratory, and the page shows the two under separate
 * headings, because a simulated result is not a measurement (vision principle
 * 13). meaning.test.ts checks that every experiment has at least one
 * observation and one prediction, that each observation's text fits its source,
 * and that no interpretation is written as settled fact.
 */

export type StatementKind = 'observation' | 'prediction' | 'postulate' | 'interpretation'

export const STATEMENT_KINDS: readonly StatementKind[] = ['observation', 'prediction', 'postulate', 'interpretation']

/** Where an observation was made: in the model on the page (exact, numerical or simulated), or in a real laboratory. */
export type ObservationSource = 'model' | 'laboratory'

export const OBSERVATION_SOURCES: readonly ObservationSource[] = ['model', 'laboratory']

export type MeaningStatement =
  | { readonly kind: 'observation'; readonly source: ObservationSource; readonly text: string }
  | { readonly kind: Exclude<StatementKind, 'observation'>; readonly text: string }

/** The four kinds of result an experiment can show (vision principle 13). */
export type ResultKind = 'published' | 'exact' | 'numerical' | 'simulated'
