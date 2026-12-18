/**
 * Helpers for showing a Google Form inside the site.
 * Pure string logic + one small server-side fetch, so this file is safe to
 * import from both server and client components.
 */

const FORM_HOSTS = new Set(['docs.google.com', 'forms.google.com'])
const SHORT_HOSTS = new Set(['forms.gle'])

/** True when the link points at a Google Form (full or forms.gle short link). */
export function isGoogleFormUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:') return false
    if (SHORT_HOSTS.has(u.hostname)) return true
    return FORM_HOSTS.has(u.hostname) && u.pathname.startsWith('/forms/')
  } catch {
    return false
  }
}

/** Turn any Google Form link into its embeddable `/viewform?embedded=true` form. */
function toEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw)
    if (!FORM_HOSTS.has(u.hostname) || !u.pathname.startsWith('/forms/')) return null
    // /edit (the editor link) and /viewform both become /viewform
    u.pathname = u.pathname.replace(/\/(edit|viewform|formResponse)\/?$/, '') + '/viewform'
    u.hash = ''
    u.searchParams.set('embedded', 'true')
    return u.toString()
  } catch {
    return null
  }
}

/**
 * Server-only. Returns the iframe-ready URL for a registration link, or null
 * when the link is not a usable Google Form. forms.gle short links are
 * followed once to find the real form address.
 */
export async function resolveFormEmbedUrl(raw: string): Promise<string | null> {
  if (!isGoogleFormUrl(raw)) return null
  let target = raw
  if (SHORT_HOSTS.has(new URL(raw).hostname)) {
    try {
      const res = await fetch(raw, { redirect: 'follow', next: { revalidate: 86400 } })
      target = res.url
    } catch {
      return null
    }
  }
  return toEmbedUrl(target)
}
