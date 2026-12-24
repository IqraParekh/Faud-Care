import { cache } from 'react'
import { getSupabasePublicClient } from '@/lib/supabase/server'
import coping from '@/content/quizzes/coping.json'
import relationships from '@/content/quizzes/relationships.json'
import settings from '@/content/quizzes/settings.json'
import ui from '@/content/quizzes/ui.json'
import { parseQuizContent } from './draft'
import type { QuizContent, QuizCopy, QuizUi, ResolvedQuiz } from './types'

type StoredQuiz = { slug: string; content: QuizContent }

/** Used until supabase/updates-quizzes.sql has been run, or if the database can't be read. */
const fallbackQuizzes: StoredQuiz[] = [coping, relationships].map(({ slug, ...content }) => ({
  slug,
  content: content as QuizContent,
}))

export const defaultLocale = settings.defaultLocale

/** Starting text for a new quiz's check-in and closing sections. */
export const starterQuiz: QuizContent = fallbackQuizzes[0].content

/** Published quizzes in admin order. Cached per request. */
const getPublishedQuizzes = cache(async (): Promise<StoredQuiz[]> => {
  const supabase = getSupabasePublicClient()
  if (!supabase) return fallbackQuizzes

  const { data, error } = await supabase
    .from('quizzes')
    .select('slug, content')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error || !data) return fallbackQuizzes
  // A row damaged by hand-editing in Supabase is skipped rather than breaking the site.
  return data.flatMap((row) => {
    const content = parseQuizContent(row.content)
    return content ? [{ slug: String(row.slug), content }] : []
  })
})

export function pickCopy(
  content: QuizContent,
  locale: string = defaultLocale,
): { copy: QuizCopy; locale: string } {
  const used =
    [locale, defaultLocale, 'en'].find((l) => l in content.translations) ??
    Object.keys(content.translations)[0]
  return { copy: content.translations[used], locale: used }
}

/** Button labels and shared wording for every quiz. */
export function getQuizUi(locale: string = defaultLocale): QuizUi {
  const all = ui.translations as Record<string, QuizUi>
  return all[locale] ?? all[defaultLocale] ?? all.en
}

export async function getAllQuizzes(locale?: string): Promise<ResolvedQuiz[]> {
  const quizzes = await getPublishedQuizzes()
  return quizzes.map(({ slug, content }, i) => {
    const { copy, locale: usedLocale } = pickCopy(content, locale)
    return {
      slug,
      locale: usedLocale,
      otherSlug: quizzes.length > 1 ? quizzes[(i + 1) % quizzes.length].slug : null,
      types: content.types,
      supportOnAnswers: content.checkInSupportOnAnswers,
      copy,
      ui: getQuizUi(usedLocale),
      showReflections: settings.showReflections === true,
      emailSignup: settings.emailSignup === true,
    }
  })
}

export async function getQuiz(slug: string, locale?: string): Promise<ResolvedQuiz | null> {
  return (await getAllQuizzes(locale)).find((q) => q.slug === slug) ?? null
}

export async function getQuizSlugs(): Promise<string[]> {
  return (await getPublishedQuizzes()).map((q) => q.slug)
}
