'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { drawThread, prefersStillness, smooth, whileVisible, type Touch } from '@/lib/wellbeing/thread'

const START_MS = 900
const LOOSEN_MS = 5200

/** The homepage's first impression: a tangled thread that loosens into a calm line. */
export function HeroThread() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [calm, setCalm] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const still = prefersStillness()
    const born = performance.now()
    const touch: Touch = { x: 0, y: 0, strength: 0 }
    let touching = false

    const stop = whileVisible(canvas, (now, dt) => {
      const progress = still ? 1 : smooth((now - born - START_MS) / LOOSEN_MS)
      touch.strength += ((touching && !still ? 1 : 0) - touch.strength) * Math.min(1, dt * 4)
      drawThread(canvas, { knotted: 1 - progress, time: still ? 0 : now / 1000, touch })
      if (progress > 0.97) setCalm(true)
    })

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      touch.x = e.clientX - box.left
      touch.y = e.clientY - box.top
      touching = true
    }
    const leave = () => {
      touching = false
    }
    canvas.addEventListener('pointerdown', move)
    canvas.addEventListener('pointermove', move)
    const ends = ['pointerup', 'pointercancel', 'pointerleave'] as const
    ends.forEach((e) => canvas.addEventListener(e, leave))
    return () => {
      stop()
      canvas.removeEventListener('pointerdown', move)
      canvas.removeEventListener('pointermove', move)
      ends.forEach((e) => canvas.removeEventListener(e, leave))
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="block h-[clamp(9rem,19vw,14rem)] w-full max-sm:-my-1 touch-pan-y" />
      <p
        className={cn(
          '-mt-5 px-5 sm:-mt-2 text-center text-[15px] text-muted-foreground transition-opacity duration-[1600ms]',
          calm ? 'opacity-100' : 'opacity-0',
        )}
      >
        Things can loosen, a little at a time.
      </p>
    </>
  )
}
