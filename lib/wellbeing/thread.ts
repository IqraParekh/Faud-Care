/** Draws FUAD's thread: a loose tangle that opens into one calm line. */

export type Touch = { x: number; y: number; strength: number }

const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const smooth = (v: number) => {
  const c = clamp(v)
  return c * c * (3 - 2 * c)
}

const POINTS = 300

/**
 * @param knotted 1 = fully tangled, 0 = a calm line
 * @param time seconds, for the slow sway (0 keeps it still)
 */
export function drawThread(
  canvas: HTMLCanvasElement,
  { knotted, time, color, touch }: { knotted: number; time: number; color?: string; touch?: Touch },
): void {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const ctx = canvas.getContext('2d')
  if (!ctx || !w || !h) return
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const cw = Math.round(w * ratio)
  const ch = Math.round(h * ratio)
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw
    canvas.height = ch
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const style = getComputedStyle(canvas)
  const ground = style.getPropertyValue('--thread-ground').trim() || '#f5f2e9'
  const stroke = color ?? (style.getPropertyValue('--thread').trim() || '#82957f')
  const radius = h * 0.36
  const width = Math.max(4.5, h * 0.028)

  const pts: [number, number][] = []
  for (let i = 0; i <= POINTS; i++) {
    const u = i / POINTS
    const x = -14 + u * (w + 28)
    let y = h / 2 + Math.sin(u * 7 + time * 0.55) * h * 0.045 + Math.sin(u * 3 - time * 0.35) * h * 0.03
    if (touch && touch.strength > 0.01) {
      const d = (x - touch.x) / (w * 0.09 + 30)
      y += (touch.y - h / 2) * 0.75 * touch.strength * Math.exp(-d * d)
    }
    // The tangle: three soft, uneven loops. Its outer ends open first.
    const s = clamp((u - 0.2) / 0.6)
    const angle = s * Math.PI * 6 - 1.2
    const r = radius * (1 + Math.sin(time * 0.8) * 0.025) * (0.6 + 0.4 * Math.cos(angle * 1.62 + 0.5))
    const mix =
      smooth((u - 0.17) / 0.12) *
      smooth((0.83 - u) / 0.12) *
      smooth(clamp(knotted * 1.5 - 0.5 * Math.abs(2 * s - 1)))
    pts.push([
      x + (w / 2 + r * 1.6 * Math.cos(angle) - x) * mix,
      y + (h / 2 + r * 1.05 * Math.sin(angle) - y) * mix,
    ])
  }

  const line = (from: number, to: number, lineStyle: string, lineWidth: number, cap: CanvasLineCap) => {
    ctx.lineCap = cap
    ctx.strokeStyle = lineStyle
    ctx.lineWidth = lineWidth
    ctx.beginPath()
    ctx.moveTo(...pts[from])
    for (let j = from + 1; j <= to; j++) ctx.lineTo(...pts[j])
    ctx.stroke()
  }
  const yarn = (from: number, to: number) => {
    line(from, to, stroke, width, 'round')
    line(from, to, 'rgba(255,255,255,0.28)', width * 0.22, 'round')
  }

  ctx.lineJoin = 'round'
  yarn(0, POINTS)
  if (knotted < 0.02) return

  // Where the thread crosses itself, lift the later strand over the earlier one.
  const first = Math.floor(POINTS * 0.15)
  const last = Math.ceil(POINTS * 0.85)
  const reach = width * 1.3
  for (let j = first + 12; j < last; j++) {
    const [ax, ay] = pts[j]
    const bx = pts[j + 1][0] - ax
    const by = pts[j + 1][1] - ay
    for (let i = first; i < j - 12; i++) {
      const [cx, cy] = pts[i]
      const dx = pts[i + 1][0] - cx
      const dy = pts[i + 1][1] - cy
      const cross = bx * dy - by * dx
      if (Math.abs(cross) < 0.35 * Math.hypot(bx, by) * Math.hypot(dx, dy)) continue
      const p = ((cx - ax) * dy - (cy - ay) * dx) / cross
      const q = ((cx - ax) * by - (cy - ay) * bx) / cross
      if (p < 0 || p >= 1 || q < 0 || q >= 1) continue
      let a = j
      let b = j + 1
      while (a > 0 && Math.hypot(pts[a][0] - ax, pts[a][1] - ay) < reach) a--
      while (b < POINTS && Math.hypot(pts[b][0] - ax, pts[b][1] - ay) < reach) b++
      line(a, b, ground, width + 5, 'butt')
      yarn(Math.max(0, a - 1), Math.min(POINTS, b + 1))
    }
  }
}

export function prefersStillness(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Calls `frame` while the element is on screen. Returns a function that stops it. */
export function whileVisible(el: Element, frame: (now: number, dt: number) => void): () => void {
  let id = 0
  let last = 0
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    frame(now, dt)
    id = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver((entries) => {
    // Several changes can arrive at once: only the latest counts.
    const entry = entries[entries.length - 1]
    cancelAnimationFrame(id)
    last = 0
    if (entry.isIntersecting) id = requestAnimationFrame(tick)
  })
  observer.observe(el)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(id)
  }
}
