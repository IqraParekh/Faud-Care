import { getPublishedServices } from '@/lib/content/services'
import type { CardCategory } from '@/lib/wellbeing/content'

export type RelatedReading = {
  title: string
  href: string
  /** Theme of the reflection offered after the quiz. */
  theme: CardCategory
}

/** Which existing service page is worth reading after each quiz. */
const serviceForQuiz: Record<string, string> = {
  coping: 'anxiety-and-stress',
  relationships: 'relationship-counselling',
}

/**
 * Something on this site to read after a quiz. Falls back to the FAQs, so it
 * never links to a service that has been unpublished in Admin → Services.
 */
export async function getRelatedReading(quizSlug: string): Promise<RelatedReading> {
  const service = (await getPublishedServices()).find((s) => s.slug === serviceForQuiz[quizSlug])
  const theme: CardCategory = quizSlug === 'relationships' ? 'Relationships' : quizSlug === 'coping' ? 'Emotions' : 'Self'
  return service
    ? { title: service.title, href: `/services/${service.slug}`, theme }
    : { title: 'Questions people often ask', href: '/faqs', theme }
}
