import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, Clock, MapPin, Monitor } from 'lucide-react'
import { getPublishedEventById, formatEventDate } from '@/lib/content/events'
import { resolveFormEmbedUrl, isGoogleFormUrl } from '@/lib/google-form'
import { RegistrationEmbed } from '@/components/events/registration-embed'
import { BreadcrumbSchema } from '@/components/seo-schema'
import { SiteImage } from '@/components/site-image'
import { webinar } from '@/lib/webinar'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'

export const revalidate = 60

type Params = { id: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params
  const event = await getPublishedEventById(id)
  return {
    title: event ? `Register: ${event.title}` : 'Event registration',
    // A form page has nothing for search engines to index.
    robots: { index: false, follow: true },
    alternates: { canonical: `/events/${id}/register` },
  }
}

export default async function EventRegisterPage({ params }: { params: Promise<Params> }) {
  const { id } = await params
  const event = await getPublishedEventById(id)
  if (!event || !event.registrationUrl) notFound()

  // Links that are not Google Forms (Zoom, YouTube…) can't be embedded.
  if (!isGoogleFormUrl(event.registrationUrl)) redirect(event.registrationUrl)

  const isPast = event.status === 'past'
  const embedUrl = isPast ? null : await resolveFormEmbedUrl(event.registrationUrl)
  const dateLabel = formatEventDate(event.date)

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Events', url: '/events' },
          { name: 'Register', url: `/events/${event.id}/register` },
        ]}
      />

      <section className="border-b border-border/70 bg-secondary/40 px-5 pb-10 pt-10 sm:px-8 md:pb-14 md:pt-14">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/events"
            className="-mt-3 mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-navy"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All events
          </Link>
          <span className="mb-3 flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.22em] text-sage">
            <span className="h-px w-6 bg-sage/60" aria-hidden="true" />
            Event registration
          </span>
          <h1 className="text-balance text-3xl leading-[1.15] text-navy sm:text-4xl">{event.title}</h1>

          <ul className="mt-5 flex flex-col gap-2 text-sm text-navy/75 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {dateLabel && (
              <li className="flex items-center gap-2">
                <CalendarDays className="size-4 shrink-0 text-sage" aria-hidden="true" />
                {dateLabel}
              </li>
            )}
            {event.time && (
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-sage" aria-hidden="true" />
                {event.time}
              </li>
            )}
            <li className="flex items-center gap-2">
              {event.mode === 'online' ? (
                <Monitor className="size-4 shrink-0 text-sage" aria-hidden="true" />
              ) : (
                <MapPin className="size-4 shrink-0 text-sage" aria-hidden="true" />
              )}
              {event.mode === 'online' ? 'Online' : event.location || 'Onsite'}
            </li>
          </ul>
        </div>
      </section>

      <section className="px-3 py-8 sm:px-8 md:py-12">
        <div className="mx-auto max-w-3xl">
          {isPast ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/60 px-8 py-14 text-center">
              <p className="text-lg text-navy">Registration for this event has closed.</p>
              <Link href="/events" className={cn(ctaVariants({ variant: 'primary', size: 'md' }))}>
                See upcoming events
              </Link>
            </div>
          ) : embedUrl ? (
            <>
              {webinar.registrationPath === `/events/${event.id}/register` && (
                <SiteImage
                  {...webinar.formHeader}
                  alt={webinar.formHeader.alt}
                  priority
                  sizes="(max-width: 800px) 100vw, 768px"
                  className="mb-4 h-auto w-full rounded-2xl border border-border sm:rounded-3xl"
                />
              )}
              <RegistrationEmbed src={embedUrl} eventTitle={event.title} />
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/60 px-8 py-14 text-center">
              <p className="text-lg text-navy">We couldn&rsquo;t load the registration form just now.</p>
              <p className="text-muted-foreground">Please try again in a moment, or contact us and we&rsquo;ll register you.</p>
              <Link href="/contact" className={cn(ctaVariants({ variant: 'primary', size: 'md' }))}>
                Contact us
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
