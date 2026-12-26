'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { META_PIXEL_ID, isPixelExcluded, trackMeta } from '@/lib/meta-pixel'

/** Last page reported. Outside React, so re-renders and Strict Mode can't repeat it. */
let lastTracked: string | null = null

/** Sends one PageView per page viewed, including client-side navigation. */
export function MetaPixel() {
  const pathname = usePathname()

  useEffect(() => {
    if (isPixelExcluded(pathname) || lastTracked === pathname) return
    lastTracked = pathname
    trackMeta('PageView')
  }, [pathname])

  if (isPixelExcluded(pathname)) return null

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: 'none' }}
        src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  )
}
