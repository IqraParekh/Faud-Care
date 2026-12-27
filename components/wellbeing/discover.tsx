'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ChoiceChips } from '@/components/wellbeing/choice-chips'
import type { DiscoverTopic } from '@/lib/wellbeing/discover'

/** Choose what you're curious about; see a few things that already exist here. */
export function Discover({ topics }: { topics: DiscoverTopic[] }) {
  const [topicId, setTopicId] = useState(topics[0]?.id)

  return (
    <div>
      <ChoiceChips label="Choose a topic" options={topics} selected={topicId} onSelect={setTopicId} className="sm:justify-start" />
      {topics.map((topic) => (
        <ul key={topic.id} hidden={topic.id !== topicId} className={cn('mt-8 divide-y divide-border border-y border-border', topic.id === topicId && 'fuad-rise')}>
          {topic.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex min-h-20 items-center justify-between gap-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-navy/40"
              >
                <span>
                  <span className="block text-sm text-muted-foreground">{item.kind}</span>
                  <span className="mt-0.5 block text-balance font-heading text-lg leading-snug text-navy sm:text-xl">{item.title}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-sage transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
