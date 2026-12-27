import { SiteImage } from '@/components/site-image'
import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getPageContent } from '@/lib/content/page-content'
import { HeroShell } from '@/components/home/hero-shell'
import { HeroThread } from '@/components/home/hero-thread'
import { BookingButton } from '@/components/booking-button'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { ctaVariants } from '@/components/ui/cta'
import { cn } from '@/lib/utils'

/** One is shown, by the visitor's own time of day (see .fuad-hero in globals.css). */
const greetings = [
  ['morning', 'Good morning. Start gently today.'],
  ['afternoon', 'Good afternoon. There’s room for you here.'],
  ['evening', 'Good evening. Let the day settle.'],
  ['night', 'It’s late, and you’re welcome here.'],
]

export async function Hero() {
  const c = await getPageContent()
  const heading = c.text('home.hero_heading')
  const description = c.text('home.hero_description')
  const secondaryCta = c.text('home.hero_secondary_cta')
  const secondaryHref = c.text('home.hero_secondary_href') || '/support'
  const secondaryClass = cn(
    ctaVariants({ variant: 'outline', size: 'lg' }),
    'border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground hover:text-background max-sm:w-full',
  )
  const external = /^https?:\/\//i.test(secondaryHref)

  return (
    <HeroShell className="overflow-hidden pb-16 md:pb-24">
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 md:pt-14">
        <p className="fuad-rise mb-3 text-[17px] text-muted-foreground">
          {greetings.map(([part, text]) => (
            <span key={part} data-greet={part}>
              {text}
            </span>
          ))}
        </p>
        <h1 className="max-w-[15em] text-balance text-4xl leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">
          {heading.split(' ').map((word, i) => (
            <Fragment key={i}>
              <span className="fuad-rise inline-block" style={{ animationDelay: `${0.2 + i * 0.12}s` }}>
                {word}
              </span>{' '}
            </Fragment>
          ))}
        </h1>
      </div>

      <HeroThread />

      <div className="mx-auto mt-8 grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:mt-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">{description}</p>

          <div className="flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
            <BookingButton size="lg" hideFallbackNote className="max-sm:w-full" />
            {external ? (
              <a href={secondaryHref} target="_blank" rel="noopener noreferrer" className={secondaryClass}>
                {secondaryCta}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>
            ) : (
              <Link href={secondaryHref} className={secondaryClass}>
                {secondaryCta}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>

          <WhatsAppButton
            variant="ghost"
            size="sm"
            className="-ml-1 w-fit px-1 text-foreground hover:text-foreground/70"
          />
        </div>

        <div className="relative aspect-4/3 overflow-hidden rounded-[2rem] border border-border">
          <SiteImage
            src={c.text('home.hero_image') || '/hero.png'}
            alt="A calm, sunlit interior with a soft armchair and plants"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="fuad-drift object-cover"
          />
          <div aria-hidden="true" className="fuad-hero-tint absolute inset-0" />
        </div>
      </div>
    </HeroShell>
  )
}
