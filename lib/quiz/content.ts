import coping from '@/content/quizzes/coping.json'
import relationships from '@/content/quizzes/relationships.json'
import settings from '@/content/quizzes/settings.json'
import ui from '@/content/quizzes/ui.json'
import type { Letter, QuizCopy, QuizUi, ResolvedQuiz } from './types'

type QuizFile = {
  slug: string
  otherQuiz: string
  types: { letter: string; slug: string }[]
  checkInSupportOnAnswers: number[]
  translations: Record<string, QuizCopy>
}

/** Add a quiz here (plus its JSON file) to publish another one. */
const quizzes: QuizFile[] = [coping as QuizFile, relationships as QuizFile]

export function getQuizSlugs(): string[] {
  return quizzes.map((q) => q.slug)
}

function pickCopy(file: QuizFile, locale: string): { copy: QuizCopy; locale: string } {
  if (file.translations[locale]) return { copy: file.translations[locale], locale }
  const fallback = settings.defaultLocale in file.translations ? settings.defaultLocale : 'en'
  return { copy: file.translations[fallback], locale: fallback }
}

export function getQuiz(slug: string, locale: string = settings.defaultLocale): ResolvedQuiz | null {
  const file = quizzes.find((q) => q.slug === slug)
  if (!file) return null
  const { copy, locale: usedLocale } = pickCopy(file, locale)
  const other = quizzes.find((q) => q.slug === file.otherQuiz)
  const uiCopy = (ui.translations as Record<string, QuizUi>)
  return {
    slug: file.slug,
    locale: usedLocale,
    otherSlug: file.otherQuiz,
    otherTitle: other ? pickCopy(other, usedLocale).copy.title : '',
    types: file.types.map((t) => ({ letter: t.letter as Letter, slug: t.slug })),
    supportOnAnswers: file.checkInSupportOnAnswers,
    copy,
    ui: uiCopy[usedLocale] ?? uiCopy[settings.defaultLocale] ?? uiCopy.en,
    showReflections: settings.showReflections === true,
    emailSignup: settings.emailSignup === true,
  }
}

export function getAllQuizzes(locale?: string): ResolvedQuiz[] {
  return quizzes.map((q) => getQuiz(q.slug, locale)).filter((q): q is ResolvedQuiz => q !== null)
}
