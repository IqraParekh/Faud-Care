'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { isPixelExcluded, trackMeta } from '@/lib/meta-pixel'
import { webinar } from '@/lib/webinar'
import { isQuiet } from '@/lib/wellbeing/quiet'

/** Downloaded only for visitors who will actually see the popup. */
const loadDialog = () => import('@/components/webinar-dialog')
const WebinarDialog = dynamic(loadDialog, { ssr: false })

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
  const isHome = pathname === '/'
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const leadSent = useRef(false)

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
      Promise.all([poster.decode(), loadDialog()])
        .then(() => {
          if (cancelled || alreadyShown()) return
          if (isQuiet()) return show()
          markShown()
          setReady(true)
          setOpen(true)
          trackMeta('ViewContent', webinar.metaParams)
        })
        .catch(() => {
          // Poster missing or blocked: show nothing, track nothing.
        })
    }
    const landed = Date.now()
    const onScroll = () => {
      if (window.scrollY < 120) return
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
      timer = window.setTimeout(show, Math.max(600, webinar.delayMs - (Date.now() - landed)))
    }
    if (isHome) window.addEventListener('scroll', onScroll, { passive: true })
    timer = window.setTimeout(show, isHome ? webinar.homeDelayMs : webinar.delayMs)
    // Let the page's own content load first.
    poster.fetchPriority = 'low'
    poster.src = webinar.posterSrc

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [excluded, isHome])

  function onRegister() {
    if (!leadSent.current) {
      leadSent.current = true
      trackMeta('Lead', webinar.metaParams)
    }
    setOpen(false)
  }

  return ready ? <WebinarDialog open={open} onOpenChange={setOpen} onRegister={onRegister} /> : null
}
