import { getPublishedServices } from '@/lib/content/services'

export type RelatedReading = { title: string; href: string }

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
  return service
    ? { title: service.title, href: `/services/${service.slug}` }
    : { title: 'Questions people often ask', href: '/faqs' }
}
