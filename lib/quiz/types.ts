/** Shapes of the quiz content files in /content/quizzes. Client-safe (types only). */

export type Letter = 'A' | 'B' | 'C' | 'D'

export type QuizOption = { letter: Letter; text: string }
export type QuizQuestion = { text: string; options: QuizOption[] }

export type QuizResult = {
  name: string
  summary: string
  strength: string
  blindSpot: string
  tryThis: string
  /** Optional faith reflection. Shown only when settings.showReflections is true. */
  reflection?: string
}

export type QuizCopy = {
  title: string
  shortTitle: string
  description: string
  intro: string
  questions: QuizQuestion[]
  checkIn: {
    question: string
    options: string[]
    support: { text: string; helpline: string; ctaLabel: string }
  }
  closing: { text: string; ctaLabel: string; ctaHref: string }
  results: Record<string, QuizResult>
}

export type QuizUi = Record<string, string>

/** Everything the client components need for one quiz, already in one language. */
export type ResolvedQuiz = {
  slug: string
  locale: string
  otherSlug: string
  otherTitle: string
  types: { letter: Letter; slug: string }[]
  /** Indexes of check-in answers that should show the support message. */
  supportOnAnswers: number[]
  copy: QuizCopy
  ui: QuizUi
  showReflections: boolean
  emailSignup: boolean
}
