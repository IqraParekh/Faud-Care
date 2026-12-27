import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { Discover } from '@/components/wellbeing/discover'
import { getDiscoverTopics } from '@/lib/wellbeing/discover'

export async function DiscoverSection() {
  return (
    <section className="px-5 py-20 sm:px-8 md:py-28">
      <Reveal className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHeading title="What are you curious about?" description="Follow whatever interests you. You can stop anywhere." />
        <Discover topics={await getDiscoverTopics()} />
      </Reveal>
    </section>
  )
}
