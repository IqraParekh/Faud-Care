/**
 * Anonymous, aggregate-only quiz analytics.
 *
 * What is sent: event name + quiz slug + question number / result slug /
 * button name. Never answers, never the check-in answer, never anything about
 * the person. Nothing is stored by this code: it only hands the event to an
 * analytics tool if one is already on the page (Plausible, GA4 gtag or a
 * dataLayer). Those tools are only present once they are added to the site
 * (after cookie consent, if the tool needs it), so with none installed this
 * does nothing. UTM tags on the landing URL are read by the tool itself.
 */
type Props = Record<string, string | number>

type AnalyticsWindow = Window & {
  plausible?: (event: string, options?: { props?: Props }) => void
  gtag?: (command: 'event', event: string, params?: Props) => void
  dataLayer?: unknown[]
}

export function track(event: string, props: Props = {}): void {
  if (typeof window === 'undefined') return
  const w = window as AnalyticsWindow
  try {
    if (typeof w.plausible === 'function') w.plausible(event, { props })
    else if (typeof w.gtag === 'function') w.gtag('event', event, props)
    else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...props })
  } catch {
    // Analytics must never break the quiz.
  }
}
