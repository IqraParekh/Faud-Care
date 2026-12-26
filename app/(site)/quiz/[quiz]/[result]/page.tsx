import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllQuizzes, getQuiz } from '@/lib/quiz/content'
import { allComboSlugs, parseComboSlug, shortName, tieHeading } from '@/lib/quiz/scoring'
import { QuizResult } from '@/components/quiz/quiz-result'
import { getRelatedReading } from '@/lib/wellbeing/related'
import { BreadcrumbSchema } from '@/components/seo-schema'
import { siteConfig } from '@/lib/site-config'

/** Every quiz × every possible result (4 single results + 11 ties = 15 each). */
export async function generateStaticParams() {
  const quizzes = await getAllQuizzes()
  return quizzes.flatMap((quiz) =>
    allComboSlugs(quiz.types.map((t) => t.slug)).map((result) => ({ quiz: quiz.slug, result })),
  )
}

type Params = { quiz: string; result: string }

async function resolve(slug: string, segment: string) {
  const quiz = await getQuiz(slug)
  if (!quiz) return null
  const typeSlugs = parseComboSlug(segment, quiz.types.map((t) => t.slug))
  if (!typeSlugs) return null
  return { quiz, typeSlugs }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { quiz: slug, result: segment } = await params
  const found = await resolve(slug, segment)
  if (!found) return {}
  const { quiz, typeSlugs } = found
  const results = typeSlugs.map((t) => quiz.copy.results[t])
  const heading =
    results.length === 1
      ? results[0].name
      : tieHeading(results.map(shortName), quiz.ui as { tieTwo: string; tieMany: string })
  const description = results.length === 1 ? results[0].summary : quiz.copy.description
  const path = `/quiz/${slug}/${segment}`
  const image = `${siteConfig.url}${path}/image?format=og`

  return {
    title: `${heading} | ${quiz.copy.shortTitle}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: heading,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: heading }],
    },
    twitter: { card: 'summary_large_image', title: heading, description, images: [image] },
  }
}

/**
 * Shareable result page. It only knows the result, never anyone's answers,
 * so it never shows the check-in support message.
 */
export default async function QuizResultPage({ params }: { params: Promise<Params> }) {
  const { quiz: slug, result: segment } = await params
  const found = await resolve(slug, segment)
  if (!found) notFound()
  const { quiz, typeSlugs } = found
  const related = await getRelatedReading(slug)

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Quizzes', url: '/quiz' },
          { name: quiz.copy.shortTitle, url: `/quiz/${slug}` },
          { name: 'Result', url: `/quiz/${slug}/${segment}` },
        ]}
      />
      <section className="px-4 py-10 sm:px-8 md:py-16">
        <div className="mx-auto max-w-2xl">
          <QuizResult quiz={quiz} typeSlugs={typeSlugs} mode="shared" related={related} />
        </div>
      </section>
    </>
  )
}
