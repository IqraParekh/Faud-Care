import type { Letter, QuizResult } from './types'

const SEPARATOR = '-and-'

/** Count the letters and return the winning letters, in A–D order. */
export function winningLetters(answers: (Letter | null)[]): Letter[] {
  const counts: Record<Letter, number> = { A: 0, B: 0, C: 0, D: 0 }
  for (const a of answers) if (a) counts[a] += 1
  const max = Math.max(...Object.values(counts))
  return (['A', 'B', 'C', 'D'] as Letter[]).filter((l) => counts[l] === max)
}

/** Result URL segment: one type ("fixer") or a tie ("fixer-and-connector"). */
export function comboSlug(typeSlugs: string[]): string {
  return typeSlugs.join(SEPARATOR)
}

/**
 * Turns a URL segment back into type slugs. Returns null unless every slug is
 * a real type, with no repeats, in the canonical A–D order (so each result has
 * exactly one URL).
 */
export function parseComboSlug(segment: string, orderedTypeSlugs: string[]): string[] | null {
  const parts = segment.split(SEPARATOR)
  if (parts.some((p) => !orderedTypeSlugs.includes(p))) return null
  if (new Set(parts).size !== parts.length) return null
  const canonical = orderedTypeSlugs.filter((s) => parts.includes(s))
  return canonical.join(SEPARATOR) === parts.join(SEPARATOR) ? parts : null
}

/** All 15 possible result URL segments for four types. */
export function allComboSlugs(orderedTypeSlugs: string[]): string[] {
  const out: string[] = []
  const n = orderedTypeSlugs.length
  for (let mask = 1; mask < 1 << n; mask++) {
    out.push(comboSlug(orderedTypeSlugs.filter((_, i) => mask & (1 << i))))
  }
  return out
}

/** "The Fixer" -> "Fixer" (used in the "You're a Fixer with a Connector streak" heading). */
export function shortName(result: Pick<QuizResult, 'name'>): string {
  return result.name.replace(/^The\s+/i, '')
}

export function fillTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))
}

/** Heading above a tied result, or '' when there is a single winner. */
export function tieHeading(
  names: string[],
  ui: { tieTwo: string; tieMany: string },
): string {
  if (names.length === 2) return fillTemplate(ui.tieTwo, { a: names[0], b: names[1] })
  if (names.length > 2) return ui.tieMany
  return ''
}

export function shuffleIndexes(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Rough time to finish, at about 12 seconds a question. */
export function quizMinutes(questions: number): number {
  return Math.max(1, Math.round((questions * 12) / 60))
}
