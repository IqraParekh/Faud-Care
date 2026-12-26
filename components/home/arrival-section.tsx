import Link from 'next/link'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { ArrivalCheckIn } from '@/components/wellbeing/arrival-check-in'

/** The homepage's one interactive moment. Everything else lives on /quiz. */
export function ArrivalSection() {
  return (
    <section className="bg-mist/25 px-5 py-20 sm:px-8 md:py-28">
      <Reveal className="mx-auto max-w-3xl">
        <SectionHeading
          align="center"
          title="How are you arriving today?"
          description="Choose whatever feels closest. There’s no right answer."
          className="mb-10"
        />
        <ArrivalCheckIn />
        <p className="mt-10 text-center text-sm">
          <Link href="/quiz" className="inline-flex min-h-11 items-center text-navy underline decoration-sage/60 underline-offset-4 transition-colors duration-500 hover:text-sage">
            Or wander over to Know yourself, gently
          </Link>
        </p>
      </Reveal>
    </section>
  )
}
