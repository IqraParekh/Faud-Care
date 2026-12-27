import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getPublishedCounsellors } from '@/lib/content/counsellors'
import { getPageContent } from '@/lib/content/page-content'
import { CounsellorPhoto, specialization } from '@/components/counsellor-list'
import { EmptyState } from '@/components/empty-state'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { ctaVariants } from '@/components/ui/cta'
import { cn } from '@/lib/utils'

/** The people behind FUAD, introduced quietly. Names and details come from Admin → Counsellors. */
export async function CounsellorsSection() {
  const counsellors = (await getPublishedCounsellors()).slice(0, 3)
  const c = await getPageContent()

  return (
    <section className="px-5 py-20 sm:px-8 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="flex flex-col items-start gap-7">
          <SectionHeading title="You don’t have to navigate everything alone." description={c.text('counsellors.description')} />
          {counsellors.length > 0 && (
            <Link href="/counsellors" className={cn(ctaVariants({ variant: 'outline', size: 'md' }), 'max-lg:hidden')}>
              Meet everyone
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {counsellors.length > 0 ? (
          <Reveal>
            <ul className="divide-y divide-border border-y border-border">
              {counsellors.map((person) => (
                <li key={person.slug}>
                  <Link
                    href={`/counsellors/${person.slug}`}
                    className="group flex items-center gap-5 py-6 outline-none focus-visible:ring-2 focus-visible:ring-navy/40"
                  >
                    <CounsellorPhoto counsellor={person} size="lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-lg text-navy sm:text-xl">{person.name}</span>
                      <span className="mt-1 block text-pretty text-[15px] leading-relaxed text-muted-foreground">
                        {specialization(person)}
                      </span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-sage transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/counsellors" className={cn(ctaVariants({ variant: 'outline', size: 'md' }), 'mt-8 w-full lg:hidden')}>
              Meet everyone
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        ) : (
          <EmptyState message="Our counsellor profiles are being updated. Please contact FUAD to learn more." />
        )}
      </div>
    </section>
  )
}
