'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { Dialog } from '@base-ui/react/dialog'
import { ArrowRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { webinar } from '@/lib/webinar'

type Props = { open: boolean; onOpenChange: (open: boolean) => void; onRegister: () => void }

/** The poster itself. Loaded by <WebinarPopup /> only when it is about to be shown. */
export default function WebinarDialog({ open, onOpenChange, onRegister }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fuad-fade fixed inset-0 z-[110] bg-navy/75 transition-opacity duration-300 data-[ending-style]:opacity-0" />
        <Dialog.Popup
          aria-label={webinar.posterAlt}
          initialFocus={closeRef}
          className="fuad-fade fixed left-1/2 top-1/2 z-[120] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-end gap-3 outline-none transition-opacity duration-300 ease-out data-[ending-style]:opacity-0"
        >
          <Dialog.Close
            ref={closeRef}
            aria-label="Close"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory text-navy shadow-lg transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
          >
            <X className="size-6" aria-hidden="true" />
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
              className="block h-auto max-h-[calc(100dvh-11rem)] w-auto max-w-[min(calc(100vw-2rem),36rem)] rounded-lg"
            />
          </Link>
          <Link
            href={webinar.registrationPath}
            onClick={onRegister}
            className={cn(ctaVariants({ variant: 'primary', size: 'lg' }), 'h-13 w-full bg-ivory text-navy hover:bg-white focus-visible:ring-ivory')}
          >
            {webinar.registerLabel}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
