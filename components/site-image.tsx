import Image, { type ImageProps } from 'next/image'

const mediaHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').hostname
  } catch {
    return ''
  }
})()

/** Images we host ourselves: files in /public and uploads from the admin panel. */
function canResize(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return true
  if (src.startsWith('/') && !src.startsWith('//')) return true
  try {
    const url = new URL(src)
    return url.protocol === 'https:' && url.hostname === mediaHost && url.pathname.startsWith('/storage/v1/object/public/')
  } catch {
    return false
  }
}

/**
 * next/image that sends each screen a suitably sized, compressed copy of our
 * own images. Image links pasted from other sites are shown exactly as they are.
 */
export function SiteImage(props: ImageProps) {
  return <Image {...props} unoptimized={props.unoptimized ?? !canResize(props.src)} />
}
