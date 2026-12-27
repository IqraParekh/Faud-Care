'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buildWhatsappUrl } from '@/lib/whatsapp'
import { useSiteSettings } from './site-settings-context'

/**
 * Subtle floating WhatsApp CTA. On phones and tablets it steps aside while
 * someone scrolls down to read, returns when they scroll up, and stays off the
 * quiz and reflection pages so it never covers a choice. Renders nothing when
 * no number is configured.
 */
export function FloatingWhatsApp() {
  const settings = useSiteSettings()
  const url = buildWhatsappUrl(settings)
  const pathname = usePathname()
  const [reading, setReading] = useState(false)
  const isHome = pathname === '/'
  const [arriving, setArriving] = useState(true)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 12) return
      setReading(y > last && y > 160)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The homepage already opens with "Start a Conversation": wait until its first moments have passed.
  useEffect(() => {
    if (!isHome) return
    const check = () => {
      const sitting = document.getElementById('sitting')
      setArriving(Boolean(sitting && sitting.getBoundingClientRect().bottom > window.innerHeight * 0.4))
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [isHome])

  if (!url) return null

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Start a Conversation on WhatsApp"
      className={cn(
        isHome && arriving && 'invisible opacity-0',
        /^\/quiz(\/|$)/.test(pathname) && 'max-lg:hidden',
        reading && 'max-lg:pointer-events-none max-lg:translate-y-24 max-lg:opacity-0 max-lg:focus-visible:translate-y-0 max-lg:focus-visible:opacity-100',
        'group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-30 inline-flex items-center gap-0 rounded-full bg-sage p-3.5 lg:z-50 lg:p-4 text-ivory shadow-lg shadow-navy/20 transition-all duration-300 hover:gap-2 hover:bg-sage/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:bottom-6 sm:right-6',
      )}
    >
      <MessageCircle className="size-6 shrink-0" aria-hidden="true" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-300 group-hover:max-w-[160px] group-hover:opacity-100">
        Start a Conversation
      </span>
    </a>
  )
}
