'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Sets data-part (morning, afternoon, evening or night, by the visitor's own
 * clock) on the hero. Colours and greetings follow from it in globals.css.
 * The inline script does it before the first paint, so nothing flickers; the
 * effect covers arriving here from another page.
 */
const partOfDay = `(function(h){return h<5||h>=21?'night':h<12?'morning':h<17?'afternoon':'evening'})(new Date().getHours())`

export function HeroShell({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const h = new Date().getHours()
    ref.current?.setAttribute('data-part', h < 5 || h >= 21 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening')
  }, [])

  return (
    <section ref={ref} suppressHydrationWarning className={`fuad-hero ${className ?? ''}`}>
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: `document.currentScript.parentElement.setAttribute('data-part',${partOfDay})` }}
      />
      {children}
    </section>
  )
}
