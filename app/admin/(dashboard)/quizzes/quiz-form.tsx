'use client'

import { useState, useTransition, type FormEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Checkbox, Field, SubmitButton, TextArea, TextInput } from '@/components/admin/admin-fields'
import { emptyQuestion, type QuizDraft } from '@/lib/quiz/draft'
import { saveQuiz } from './actions'

const smallButton =
  'inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm text-navy transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50'

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div>
        <h2 className="font-heading text-lg text-navy">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

/** Copy of `list` with one item changed. */
function withItem<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

export function QuizForm({ id, initial }: { id: string | null; initial: QuizDraft }) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()

  const set = (patch: Partial<QuizDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const setCheckIn = (patch: Partial<QuizDraft['checkIn']>) => set({ checkIn: { ...draft.checkIn, ...patch } })
  const setClosing = (patch: Partial<QuizDraft['closing']>) => set({ closing: { ...draft.closing, ...patch } })
  const setResult = (i: number, patch: Partial<QuizDraft['results'][number]>) =>
    set({ results: withItem(draft.results, i, patch) })
  const setQuestion = (i: number, patch: Partial<QuizDraft['questions'][number]>) =>
    set({ questions: withItem(draft.questions, i, patch) })

  function moveQuestion(from: number, to: number) {
    const questions = [...draft.questions]
    ;[questions[from], questions[to]] = [questions[to], questions[from]]
    set({ questions })
  }

  // Submitted by hand (not as a form action) so nothing typed is cleared if saving fails.
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    startSaving(async () => {
      try {
        const result = await saveQuiz(id, draft)
        if (result?.error) setError(result.error)
      } catch (err) {
        // Next.js signals the redirect after a successful save by throwing.
        if (err && typeof err === 'object' && 'digest' in err && String(err.digest).startsWith('NEXT_REDIRECT')) throw err
        setError('Could not reach the server. Your changes are still here, so please try again.')
      }
    })
  }

  const resultName = (i: number) => draft.results[i].name.trim() || `Result ${i + 1}`

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <Section title="About the quiz">
        <Field label="Title" hint="Usually a question, e.g. What's your coping style under stress?">
          <TextInput value={draft.title} onChange={(e) => set({ title: e.target.value })} required />
        </Field>
        <Field label="Short title" hint="Used above results and on share images. Leave empty to use the title.">
          <TextInput value={draft.shortTitle} onChange={(e) => set({ shortTitle: e.target.value })} />
        </Field>
        <Field
          label="Link name"
          hint={
            id
              ? 'The address is /quiz/<link name>. Changing it breaks links people have already shared.'
              : 'The address is /quiz/<link name>. Leave empty to create it from the title.'
          }
        >
          <TextInput
            value={draft.slug}
            onChange={(e) => set({ slug: e.target.value })}
            placeholder="coping"
            required={id !== null}
          />
        </Field>
        <Field label="Description" hint="Shown on the Quizzes page and in search results.">
          <TextArea value={draft.description} onChange={(e) => set({ description: e.target.value })} required />
        </Field>
        <Field label="Introduction" hint="Shown on the quiz's start screen.">
          <TextArea value={draft.intro} onChange={(e) => set({ intro: e.target.value })} required />
        </Field>
      </Section>

      <Section
        title="Results"
        hint="Every quiz has four results. People get the one they chose most often, or a blend if there is a tie."
      >
        {draft.results.map((r, i) => (
          <fieldset key={i} className="flex flex-col gap-4 rounded-xl border border-border p-4">
            <legend className="px-1 text-sm font-medium text-navy">{resultName(i)}</legend>
            <Field label="Name" hint="e.g. The Fixer">
              <TextInput value={r.name} onChange={(e) => setResult(i, { name: e.target.value })} required />
            </Field>
            <Field label="Summary">
              <TextArea value={r.summary} onChange={(e) => setResult(i, { summary: e.target.value })} required />
            </Field>
            <Field label="Strength">
              <TextArea value={r.strength} onChange={(e) => setResult(i, { strength: e.target.value })} required />
            </Field>
            <Field label="Blind spot">
              <TextArea value={r.blindSpot} onChange={(e) => setResult(i, { blindSpot: e.target.value })} required />
            </Field>
            <Field label="Try this">
              <TextArea value={r.tryThis} onChange={(e) => setResult(i, { tryThis: e.target.value })} required />
            </Field>
            <Field label="Faith reflection (optional)">
              <TextArea value={r.reflection} onChange={(e) => setResult(i, { reflection: e.target.value })} />
            </Field>
          </fieldset>
        ))}
      </Section>

      <Section
        title="Questions"
        hint="Each answer counts towards one result. Visitors see the answers in a random order and never see which result they belong to."
      >
        {draft.questions.map((q, i) => (
          <fieldset key={i} className="flex flex-col gap-4 rounded-xl border border-border p-4">
            <legend className="px-1 text-sm font-medium text-navy">Question {i + 1}</legend>
            <Field label="Question">
              <TextInput value={q.text} onChange={(e) => setQuestion(i, { text: e.target.value })} required />
            </Field>
            {q.options.map((option, o) => (
              <Field key={o} label={`Answer for ${resultName(o)}`}>
                <TextInput
                  value={option}
                  onChange={(e) =>
                    setQuestion(i, { options: q.options.map((old, n) => (n === o ? e.target.value : old)) })
                  }
                  required
                />
              </Field>
            ))}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={smallButton}
                disabled={i === 0}
                onClick={() => moveQuestion(i, i - 1)}
                aria-label={`Move question ${i + 1} up`}
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={smallButton}
                disabled={i === draft.questions.length - 1}
                onClick={() => moveQuestion(i, i + 1)}
                aria-label={`Move question ${i + 1} down`}
              >
                <ArrowDown className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={smallButton}
                disabled={draft.questions.length === 1}
                onClick={() => set({ questions: draft.questions.filter((_, n) => n !== i) })}
                aria-label={`Remove question ${i + 1}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          className={`${smallButton} w-fit`}
          onClick={() => set({ questions: [...draft.questions, emptyQuestion()] })}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add question
        </button>
      </Section>

      <Section
        title="Wellbeing check-in"
        hint="One last, unscored question. Tick the answers that should show the support message above the result. Nobody's answer is saved."
      >
        <Field label="Check-in question">
          <TextInput
            value={draft.checkIn.question}
            onChange={(e) => setCheckIn({ question: e.target.value })}
            required
          />
        </Field>
        {draft.checkIn.options.map((o, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Field label={`Check-in answer ${i + 1}`}>
              <TextInput
                value={o.text}
                onChange={(e) => setCheckIn({ options: withItem(draft.checkIn.options, i, { text: e.target.value }) })}
                required
              />
            </Field>
            <div className="flex items-center justify-between gap-3">
              <Checkbox
                label="Show the support message"
                checked={o.support}
                onChange={(e) =>
                  setCheckIn({ options: withItem(draft.checkIn.options, i, { support: e.target.checked }) })
                }
              />
              <button
                type="button"
                className={smallButton}
                disabled={draft.checkIn.options.length <= 2}
                onClick={() => setCheckIn({ options: draft.checkIn.options.filter((_, n) => n !== i) })}
                aria-label={`Remove check-in answer ${i + 1}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className={`${smallButton} w-fit`}
          onClick={() => setCheckIn({ options: [...draft.checkIn.options, { text: '', support: false }] })}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add answer
        </button>
        <Field label="Support message">
          <TextArea
            value={draft.checkIn.supportText}
            onChange={(e) => setCheckIn({ supportText: e.target.value })}
            required
          />
        </Field>
        <Field label="Helpline details (optional)" hint="Shown inside the support message.">
          <TextArea value={draft.checkIn.helpline} onChange={(e) => setCheckIn({ helpline: e.target.value })} />
        </Field>
        <Field label="Support button text">
          <TextInput
            value={draft.checkIn.ctaLabel}
            onChange={(e) => setCheckIn({ ctaLabel: e.target.value })}
            required
          />
        </Field>
      </Section>

      <Section title="Closing message" hint="Shown under every result.">
        <Field label="Message">
          <TextArea value={draft.closing.text} onChange={(e) => setClosing({ text: e.target.value })} required />
        </Field>
        <Field label="Button text">
          <TextInput
            value={draft.closing.ctaLabel}
            onChange={(e) => setClosing({ ctaLabel: e.target.value })}
            required
          />
        </Field>
        <Field label="Button link" hint="A page on this site, e.g. /services, or a full https:// address.">
          <TextInput value={draft.closing.ctaHref} onChange={(e) => setClosing({ ctaHref: e.target.value })} required />
        </Field>
      </Section>

      <Checkbox
        label="Published (visible on the site)"
        checked={draft.published}
        onChange={(e) => set({ published: e.target.checked })}
      />

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <SubmitButton className="w-fit" disabled={saving}>
        {saving ? 'Saving…' : 'Save quiz'}
      </SubmitButton>
    </form>
  )
}
