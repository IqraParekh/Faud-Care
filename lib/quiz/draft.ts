import type { Letter, QuizContent, QuizCopy } from './types'

/**
 * The admin editor's view of a quiz: flat, plain strings, one language.
 * Client-safe. Every quiz has four results (A–D) and every question has one
 * answer per result, in the same order as `results`.
 */
export type QuizDraft = {
  slug: string
  published: boolean
  title: string
  shortTitle: string
  description: string
  intro: string
  results: {
    name: string
    summary: string
    strength: string
    blindSpot: string
    tryThis: string
    reflection: string
  }[]
  questions: { text: string; options: string[] }[]
  checkIn: {
    question: string
    options: { text: string; support: boolean }[]
    supportText: string
    helpline: string
    ctaLabel: string
  }
  closing: { text: string; ctaLabel: string; ctaHref: string }
}

export const LETTERS: Letter[] = ['A', 'B', 'C', 'D']

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '')
}

/** "The Fixer" -> "fixer". "and" is dropped because it joins tied results in URLs. */
function resultSlug(name: string): string {
  return slugify(name.replace(/^The\s+/i, ''))
    .split('-')
    .filter((word) => word !== 'and')
    .join('-')
}

export function emptyResult(): QuizDraft['results'][number] {
  return { name: '', summary: '', strength: '', blindSpot: '', tryThis: '', reflection: '' }
}

export function emptyQuestion(): QuizDraft['questions'][number] {
  return { text: '', options: LETTERS.map(() => '') }
}

export function draftFromCopy(
  slug: string,
  published: boolean,
  content: QuizContent,
  copy: QuizCopy,
): QuizDraft {
  return {
    slug,
    published,
    title: copy.title,
    shortTitle: copy.shortTitle,
    description: copy.description,
    intro: copy.intro,
    results: content.types.map((t) => ({ ...emptyResult(), ...copy.results[t.slug] })),
    questions: copy.questions.map((q) => ({
      text: q.text,
      options: content.types.map((t) => q.options.find((o) => o.letter === t.letter)?.text ?? ''),
    })),
    checkIn: {
      question: copy.checkIn.question,
      options: copy.checkIn.options.map((text, i) => ({
        text,
        support: content.checkInSupportOnAnswers.includes(i),
      })),
      supportText: copy.checkIn.support.text,
      helpline: copy.checkIn.support.helpline,
      ctaLabel: copy.checkIn.support.ctaLabel,
    },
    closing: { ...copy.closing },
  }
}

const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/**
 * Checks an edited quiz and turns it into what is stored. `existing` is the
 * saved quiz when editing: its result links and other languages are kept.
 */
export function contentFromDraft(
  draft: QuizDraft,
  locale: string,
  existing?: QuizContent,
): { content: QuizContent } | { error: string } {
  const title = str(draft.title)
  if (!title) return { error: 'Please enter a title.' }

  if (draft.results.length !== LETTERS.length) return { error: 'A quiz needs exactly four results.' }
  const results = draft.results.map((r) => ({
    name: str(r.name),
    summary: str(r.summary),
    strength: str(r.strength),
    blindSpot: str(r.blindSpot),
    tryThis: str(r.tryThis),
    reflection: str(r.reflection),
  }))
  for (const [i, { reflection: _optional, ...required }] of results.entries()) {
    if (Object.values(required).some((v) => !v)) {
      return { error: `Result ${i + 1}: please fill in every box (only the reflection is optional).` }
    }
  }

  const types =
    existing?.types ?? results.map((r, i) => ({ letter: LETTERS[i], slug: resultSlug(r.name) }))
  if (types.some((t) => !t.slug)) return { error: 'Result names need at least one English letter or number.' }
  if (new Set(types.map((t) => t.slug)).size !== types.length) {
    return { error: 'Each result needs a different name.' }
  }

  if (draft.questions.length === 0) return { error: 'Add at least one question.' }
  const questions = draft.questions.map((q) => ({
    text: str(q.text),
    options: types.map((t, i) => ({ letter: t.letter, text: str(q.options[i]) })),
  }))
  const badQuestion = questions.findIndex((q) => !q.text || q.options.some((o) => !o.text))
  if (badQuestion >= 0) {
    return { error: `Question ${badQuestion + 1}: please fill in the question and all four answers.` }
  }

  const { checkIn, closing } = draft
  const checkInOptions = checkIn.options.map((o) => ({ text: str(o.text), support: o.support === true }))
  if (!str(checkIn.question) || checkInOptions.length < 2 || checkInOptions.some((o) => !o.text)) {
    return { error: 'The check-in needs a question and at least two answers, none of them empty.' }
  }
  if (!str(checkIn.supportText) || !str(checkIn.ctaLabel)) {
    return { error: 'Please fill in the support message and its button text.' }
  }

  const ctaHref = str(closing.ctaHref)
  if (!str(closing.text) || !str(closing.ctaLabel)) {
    return { error: 'Please fill in the closing message and its button text.' }
  }
  if (!/^(\/(?!\/)|https?:\/\/)/i.test(ctaHref)) {
    return { error: 'The closing button link must start with / or https://' }
  }

  const copy: QuizCopy = {
    title,
    shortTitle: str(draft.shortTitle) || title,
    description: str(draft.description),
    intro: str(draft.intro),
    questions,
    checkIn: {
      question: str(checkIn.question),
      options: checkInOptions.map((o) => o.text),
      support: {
        text: str(checkIn.supportText),
        helpline: str(checkIn.helpline),
        ctaLabel: str(checkIn.ctaLabel),
      },
    },
    closing: { text: str(closing.text), ctaLabel: str(closing.ctaLabel), ctaHref },
    results: Object.fromEntries(types.map((t, i) => [t.slug, results[i]])),
  }

  return {
    content: {
      types,
      checkInSupportOnAnswers: checkInOptions.flatMap((o, i) => (o.support ? [i] : [])),
      translations: { ...existing?.translations, [locale]: copy },
    },
  }
}

/** Returns the stored JSON if the quiz pages can safely render it, otherwise null. */
export function parseQuizContent(value: unknown): QuizContent | null {
  try {
    const content = value as QuizContent
    const copies = Object.values(content.translations)
    const ok =
      content.types.length === LETTERS.length &&
      content.types.every((t, i) => t.letter === LETTERS[i] && Boolean(t.slug)) &&
      Array.isArray(content.checkInSupportOnAnswers) &&
      copies.length > 0 &&
      copies.every(
        (c) =>
          Boolean(c.title) &&
          c.questions.length > 0 &&
          c.questions.every((q) => Boolean(q.text) && q.options.length > 0) &&
          c.checkIn.options.length > 0 &&
          Boolean(c.checkIn.support) &&
          Boolean(c.closing.ctaHref) &&
          content.types.every((t) => Boolean(c.results[t.slug]?.name)),
      )
    return ok ? content : null
  } catch {
    return null
  }
}
