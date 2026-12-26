/**
 * Meta (Facebook) Pixel. This is the only place the Pixel is initialised.
 *
 * Follows Meta's standard base code, with two settings for this site:
 * - disablePushState: fbevents.js would otherwise send its own PageView on
 *   every client-side navigation, doubling the one sent by <MetaPixel />.
 * - autoConfig off: only the events we send ourselves reach Meta, not
 *   automatic reports of which buttons people click.
 */
export const META_PIXEL_ID = '1168949085550031'

type FbqParams = Record<string, string | number>

type Fbq = {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: Fbq
  loaded: boolean
  version: string
  disablePushState?: boolean
}

type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq }

/**
 * Pages Meta should not hear about: the admin panel, and quiz results, whose
 * address says something personal about the visitor.
 */
export function isPixelExcluded(pathname: string): boolean {
  return /^\/admin(\/|$)/.test(pathname) || /^\/quiz\/[^/]+\/[^/]+/.test(pathname)
}

let initialised = false

function init(): Fbq | null {
  if (typeof window === 'undefined') return null
  const w = window as PixelWindow

  if (!w.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue.push(args)
    }) as Fbq
    fbq.queue = []
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    w.fbq = fbq
    if (!w._fbq) w._fbq = fbq

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }

  if (!initialised) {
    initialised = true
    w.fbq.disablePushState = true
    w.fbq('set', 'autoConfig', false, META_PIXEL_ID)
    w.fbq('init', META_PIXEL_ID)
  }
  return w.fbq
}

/** Send a standard Meta event. Tracking must never break the page. */
export function trackMeta(event: string, params?: FbqParams): void {
  if (typeof window === 'undefined' || isPixelExcluded(window.location.pathname)) return
  try {
    const fbq = init()
    if (params) fbq?.('track', event, params)
    else fbq?.('track', event)
  } catch {
    // Ignore: blocked or unavailable.
  }
}
