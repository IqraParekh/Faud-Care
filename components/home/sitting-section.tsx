import { SectionHeading } from '@/components/section-heading'
import { SittingWithYou } from '@/components/wellbeing/sitting-with-you'
import { getExploreLinks } from '@/lib/wellbeing/discover'

/** The heart of the homepage. The popup and floating button wait until it has been passed (#sitting). */
export async function SittingSection() {
  return (
    <section id="sitting" className="fuad-room-ground scroll-mt-18 overflow-hidden pb-16 pt-14 md:pb-24 md:pt-20">
      <SectionHeading align="center" title="What’s sitting with you today?" className="mb-8 px-5" />
      <SittingWithYou explore={await getExploreLinks()} />
    </section>
  )
}
