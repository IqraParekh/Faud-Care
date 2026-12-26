'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { isPixelExcluded, trackMeta } from '@/lib/meta-pixel'
import { webinar } from '@/lib/webinar'
import { isQuiet } from '@/lib/wellbeing/quiet'

/** Backup for browsers that block sessionStorage. */
let shownThisVisit = false

function alreadyShown(): boolean {
  if (shownThisVisit) return true
  try {
    return sessionStorage.getItem(webinar.sessionKey) === '1'
  } catch {
    return false
  }
}

function markShown() {
  shownThisVisit = true
  try {
    sessionStorage.setItem(webinar.sessionKey, '1')
  } catch {
    // Storage blocked: shownThisVisit still covers this visit.
  }
}

/** Registration pages (the "You're registered" screen is the same page) and quiz results. */
function isPopupExcluded(pathname: string): boolean {
  return /^\/events\/[^/]+\/register\/?$/.test(pathname) || isPixelExcluded(pathname)
}

/**
 * Webinar poster, shown once per browsing session a few seconds after landing.
 * It opens only after the poster has loaded, so ViewContent always means the
 * visitor really saw it.
 */
export function WebinarPopup() {
  const pathname = usePathname()
  const excluded = isPopupExcluded(pathname)
  const [open, setOpen] = useState(false)
  const leadSent = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (excluded) {
      setOpen(false)
      return
    }
    if (alreadyShown() || Date.now() >= Date.parse(webinar.endsAt)) return

    let cancelled = false
    const poster = new Image()
    let timer = 0
    const show = () => {
      // Never interrupt someone taking a pause; look again shortly.
      if (isQuiet()) {
        timer = window.setTimeout(show, webinar.delayMs)
        return
      }
      poster
        .decode()
        .then(() => {
          if (cancelled || alreadyShown()) return
          if (isQuiet()) return show()
          markShown()
          setOpen(true)
          trackMeta('ViewContent', webinar.metaParams)
        })
        .catch(() => {
          // Poster missing or blocked: show nothing, track nothing.
        })
    }
    timer = window.setTimeout(show, webinar.delayMs)
    poster.src = webinar.posterSrc

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [excluded])

  function onRegister() {
    if (!leadSent.current) {
      leadSent.current = true
      trackMeta('Lead', webinar.metaParams)
    }
    setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[110] bg-navy/75 transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          aria-label={webinar.posterAlt}
          initialFocus={closeRef}
          className="fixed left-1/2 top-1/2 z-[120] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-end gap-3 outline-none transition duration-300 ease-out data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0"
        >
          <Dialog.Close
            ref={closeRef}
            aria-label="Close"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ivory text-navy shadow-lg transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
          >
            <X className="size-5" aria-hidden="true" />
          </Dialog.Close>
          <Link
            href={webinar.registrationPath}
            onClick={onRegister}
            className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
          >
            {/* Plain img: keeps the poster's own proportions at any screen size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={webinar.posterSrc}
              alt={webinar.posterAlt}
              className="block h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-[min(calc(100vw-2rem),36rem)] rounded-lg"
            />
          </Link>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
