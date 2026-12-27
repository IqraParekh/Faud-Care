import { SiteImage } from '@/components/site-image'
import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getPageContent } from '@/lib/content/page-content'
import { HeroShell } from '@/components/home/hero-shell'
import { HeroThread } from '@/components/home/hero-thread'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'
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

/** A small suggestion that suits the hour, shown the same way as the greeting. */
const suggestions = [
  ['morning', 'Before the day gets busy, take a minute that’s yours.'],
  ['afternoon', 'In the middle of things? Take a minute that’s yours.'],
  ['evening', 'Before the day ends, take a little time for yourself.'],
  ['night', 'Nothing has to be sorted out tonight. Something small is enough.'],
]

export async function Hero() {
  const c = await getPageContent()
  const heading = c.text('home.hero_heading')
  const description = c.text('home.hero_description')
  const secondaryCta = c.text('home.hero_secondary_cta')
  const secondaryHref = c.text('home.hero_secondary_href') || '/support'
  const secondaryClass = cn(
    ctaVariants({ variant: 'outline', size: 'lg' }),
    'border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground hover:text-background px-8 max-sm:w-full',
  )
  const external = /^https?:\/\//i.test(secondaryHref)

  return (
    <HeroShell className="overflow-hidden pb-12 md:pb-20">
      <div className="mx-auto max-w-6xl px-5 pt-5 sm:px-8 md:pt-10">
        <p className="fuad-rise mb-3 text-base sm:text-[17px] text-muted-foreground">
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

      <div className="mx-auto mt-6 grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:mt-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">{description}</p>

          <div className="flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
            <WhatsAppButton variant="primary" size="lg" className="px-8 max-sm:w-full" />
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

          {/* By day, phones go straight on to "What's sitting with you today?" instead. */}
          <div className="fuad-suggest border-t border-border pt-5">
            <p className="text-pretty text-[15px] leading-relaxed text-muted-foreground">
              {suggestions.map(([part, text]) => (
                <span key={part} data-when={part}>
                  {text}
                </span>
              ))}
            </p>
            <div className="mt-1 flex flex-wrap gap-x-6">
              <OneMinutePause variant="ghost" size="sm" className="px-0 text-foreground hover:text-foreground/70" />
              <Link
                href="/quiz#reflect"
                data-when="evening night"
                className={cn(ctaVariants({ variant: 'ghost', size: 'sm' }), 'px-0 text-foreground hover:text-foreground/70')}
              >
                Draw a reflection card
              </Link>
            </div>
            <p data-when="night" className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
              If tonight feels unsafe, please contact your local emergency services or someone you trust now.
            </p>
          </div>
        </div>

        {/* On phones and tablets this photo sits in the introduction below, so the next moment comes sooner. */}
        <div className="relative hidden aspect-4/3 overflow-hidden lg:block rounded-[2rem] border border-border">
          <SiteImage
            src={c.text('home.hero_image') || '/hero.png'}
            alt="A calm, sunlit interior with a soft armchair and plants"
            fill
            sizes="45vw"
            className="fuad-drift object-cover"
          />
          <div aria-hidden="true" className="fuad-hero-tint absolute inset-0" />
        </div>
      </div>
    </HeroShell>
  )
}
