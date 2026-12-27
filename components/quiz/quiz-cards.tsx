import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { quizMinutes } from '@/lib/quiz/scoring'
import type { ResolvedQuiz } from '@/lib/quiz/types'
import { ctaVariants } from '@/components/ui/cta'
import { Reveal } from '@/components/reveal'

/** One card per quiz: what it explores, how long it takes, and one clear way in. */
export function QuizCards({ quizzes }: { quizzes: ResolvedQuiz[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6">
      {quizzes.map((quiz, i) => (
        <Reveal key={quiz.slug} delay={i * 100} className="h-full">
          <article className="flex h-full flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6 transition-all duration-700 ease-out hover:border-sage/50 sm:p-9">
            <h3 className="text-balance text-2xl leading-snug text-navy">{quiz.copy.title}</h3>
            <p className="mb-3 text-pretty leading-relaxed text-muted-foreground">{quiz.copy.description}</p>
            <Link
              href={`/quiz/${quiz.slug}`}
              aria-label={`${quiz.ui.takeThis}: ${quiz.copy.title}`}
              className={cn(ctaVariants({ variant: 'primary', size: 'md' }), 'mt-auto max-sm:w-full')}
            >
              {quiz.ui.takeThis} · {quizMinutes(quiz.copy.questions.length)} min
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </article>
        </Reveal>
      ))}
    </div>
  )
}
