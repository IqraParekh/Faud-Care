import Link from 'next/link'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { pickCopy } from '@/lib/quiz/content'
import { parseQuizContent } from '@/lib/quiz/draft'
import { SubmitButton } from '@/components/admin/admin-fields'
import { moveQuiz, toggleQuiz } from './actions'
import { DeleteQuizButton } from './delete-quiz-button'

export default async function AdminQuizzesPage() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = supabase
    ? await supabase
        .from('quizzes')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })
    : { data: [], error: null }

  const quizzes = (data ?? []).map((row) => {
    const content = parseQuizContent(row.content)
    const copy = content ? pickCopy(content).copy : null
    return {
      id: String(row.id),
      slug: String(row.slug),
      published: row.published === true,
      title: copy?.title ?? String(row.slug),
      questions: copy?.questions.length ?? null,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl text-navy">Quizzes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown on the Quizzes page in this order. Only published quizzes are visible to visitors.
          </p>
        </div>
        {!error && (
          <Link
            href="/admin/quizzes/new"
            className="shrink-0 rounded-lg bg-sage px-4 py-2 text-sm font-medium text-ivory hover:bg-sage/90"
          >
            Add quiz
          </Link>
        )}
      </div>

      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Could not load quizzes: {error.message}. If the table is missing, run
          <code className="mx-1">supabase/updates-quizzes.sql</code> in the Supabase SQL Editor. Until then, visitors
          see the two original quizzes.
        </p>
      ) : quizzes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/60 px-8 py-14 text-center text-sm text-muted-foreground">
          No quizzes yet. Add the first one above.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {quizzes.map((q, i) => (
            <div
              key={q.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 xl:flex-row xl:items-center xl:justify-between"
            >
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-sm font-medium text-navy">{q.title}</p>
                <p className="text-sm text-muted-foreground">
                  /quiz/{q.slug}
                  {q.questions === null
                    ? ' · Content is damaged, so visitors can’t see it'
                    : ` · ${q.questions} question${q.questions === 1 ? '' : 's'}`}
                </p>
                <span
                  className={`mt-1 inline-block w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    q.published ? 'bg-sage/15 text-sage' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {q.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <form action={moveQuiz}>
                  <input type="hidden" name="id" value={q.id} />
                  <input type="hidden" name="direction" value="up" />
                  <SubmitButton variant="outline" className="px-2.5 py-1.5" disabled={i === 0}>
                    <ArrowUp className="size-4" aria-label="Move up" />
                  </SubmitButton>
                </form>
                <form action={moveQuiz}>
                  <input type="hidden" name="id" value={q.id} />
                  <input type="hidden" name="direction" value="down" />
                  <SubmitButton variant="outline" className="px-2.5 py-1.5" disabled={i === quizzes.length - 1}>
                    <ArrowDown className="size-4" aria-label="Move down" />
                  </SubmitButton>
                </form>
                <form action={toggleQuiz}>
                  <input type="hidden" name="id" value={q.id} />
                  <input type="hidden" name="published" value={String(!q.published)} />
                  <SubmitButton variant="outline" className="px-3 py-1.5">
                    {q.published ? 'Unpublish' : 'Publish'}
                  </SubmitButton>
                </form>
                <Link
                  href={`/admin/quizzes/${q.id}`}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm text-navy hover:bg-muted"
                >
                  Edit
                </Link>
                <DeleteQuizButton id={q.id} title={q.title} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
