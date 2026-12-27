import { formatEventDate, getPublishedEvents } from '@/lib/content/events'
import { getPublishedServices } from '@/lib/content/services'
import { getAllQuizzes } from '@/lib/quiz/content'
import { quizMinutes } from '@/lib/quiz/scoring'
import type { CardCategory, TangleId } from '@/lib/wellbeing/content'

/**
 * Finds things that already exist on this site. Nothing is invented: anything
 * unpublished in the admin panel simply drops out.
 */

export type ExploreLink = { href: string; note: string }

export type DiscoverItem = { kind: string; title: string; href: string }
export type DiscoverTopic = { id: string; label: string; items: DiscoverItem[] }

/** /quiz#reflect-<theme> opens the reflection cards on that theme. */
export function cardsHref(theme: CardCategory): string {
  return `/quiz#reflect-${theme.toLowerCase().replace(/\s+/g, '-')}`
}

async function load() {
  const [quizzes, services, { events }] = await Promise.all([getAllQuizzes(), getPublishedServices(), getPublishedEvents()])
  return {
    quiz: (slug: string) => quizzes.find((q) => q.slug === slug),
    service: (slug: string) => services.find((s) => s.slug === slug),
    webinar: events.find((e) => e.status === 'upcoming' && /disagreement/i.test(e.title)),
  }
}

/** Where "Explore something that may help" leads for each choice. */
export async function getExploreLinks(): Promise<Record<TangleId, ExploreLink>> {
  const { quiz, webinar } = await load()
  const quizLink = (slug: string, note: string): ExploreLink =>
    quiz(slug) ? { href: `/quiz/${slug}`, note } : { href: '/quiz', note: 'Short quizzes to help you reflect' }

  return {
    worry: quizLink('coping', 'A short quiz on how you cope under stress'),
    hurt: quizLink('relationships', 'A short quiz on how you show up in close relationships'),
    decision: { href: cardsHref('Growth'), note: 'A reflection card to think it over' },
    unsaid: webinar
      ? { href: `/events#event-${webinar.id}`, note: `Our ${webinar.title} webinar` }
      : { href: cardsHref('Communication'), note: 'A reflection card on finding the words' },
  }
}

/** Existing quizzes, cards, support areas and events, gathered by what they're about. */
export async function getDiscoverTopics(): Promise<DiscoverTopic[]> {
  const { quiz, service, webinar } = await load()

  const quizItem = (slug: string): DiscoverItem[] => {
    const q = quiz(slug)
    return q
      ? [{ kind: `Quiz · ${quizMinutes(q.copy.questions.length)} min`, title: q.copy.title, href: `/quiz/${slug}` }]
      : []
  }
  const serviceItem = (slug: string): DiscoverItem[] => {
    const s = service(slug)
    return s ? [{ kind: 'How FUAD can help', title: s.title, href: `/services/${slug}` }] : []
  }
  const cards = (theme: CardCategory, title: string): DiscoverItem => ({
    kind: 'Reflection cards',
    title,
    href: cardsHref(theme),
  })

  return [
    {
      id: 'yourself',
      label: 'Understanding yourself',
      items: [...quizItem('coping'), cards('Self', 'Questions about being yourself'), ...serviceItem('individual-counselling')],
    },
    {
      id: 'relationships',
      label: 'Relationships',
      items: [
        ...quizItem('relationships'),
        cards('Relationships', 'Questions about the people close to you'),
        ...serviceItem('relationship-counselling'),
        ...serviceItem('marriage-counselling'),
      ],
    },
    {
      id: 'wellbeing',
      label: 'Emotional wellbeing',
      items: [
        { kind: 'Pause · 1 min', title: 'Six slow breaths, with words to follow', href: '/quiz#pause' },
        cards('Emotions', 'Questions about what you’re feeling'),
        ...serviceItem('anxiety-and-stress'),
      ],
    },
    {
      id: 'communication',
      label: 'Communication',
      items: [
        ...(webinar
          ? [
              {
                kind: ['Webinar', webinar.date && formatEventDate(webinar.date)].filter(Boolean).join(' · '),
                title: webinar.title,
                href: `/events#event-${webinar.id}`,
              },
            ]
          : []),
        cards('Communication', 'Questions about being heard'),
      ],
    },
    {
      id: 'growth',
      label: 'Personal growth',
      items: [
        cards('Growth', 'Questions about what you’re learning'),
        cards('Letting go', 'Questions about putting things down'),
        ...serviceItem('personal-growth'),
      ],
    },
  ]
}
