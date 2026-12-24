import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getQuiz } from '@/lib/quiz/content'
import { parseComboSlug, shortName, tieHeading } from '@/lib/quiz/scoring'
import { siteConfig } from '@/lib/site-config'

export const runtime = 'nodejs'

type Params = { quiz: string; result: string }

const NAVY = '#23374f'
const IVORY = '#f5f2e9'
const SAGE = '#9db09a' // lighter sage so it reads on navy
const BEIGE = '#dfceb2'

/**
 * Per-format layout. `story` keeps content away from the top and bottom
 * ~250px that Instagram covers with its own buttons.
 */
const FORMATS = {
  post: { w: 1080, h: 1350, padX: 96, padTop: 110, padBottom: 110, logo: 300, label: 28, name: 112, desc: 40, cta: 30 },
  story: { w: 1080, h: 1920, padX: 96, padTop: 270, padBottom: 300, logo: 320, label: 30, name: 120, desc: 42, cta: 32 },
  og: { w: 1200, h: 630, padX: 72, padTop: 56, padBottom: 56, logo: 220, label: 20, name: 76, desc: 28, cta: 22 },
} as const

type FormatKey = keyof typeof FORMATS

async function loadAsset(rel: string): Promise<Buffer | null> {
  try {
    return await readFile(path.join(process.cwd(), rel))
  } catch {
    return null
  }
}

export async function GET(req: Request, { params }: { params: Promise<Params> }) {
  const { quiz: slug, result: segment } = await params
  const url = new URL(req.url)
  const formatParam = url.searchParams.get('format') ?? 'post'
  const format: FormatKey = formatParam in FORMATS ? (formatParam as FormatKey) : 'post'
  const f = FORMATS[format]

  const quiz = await getQuiz(slug)
  const typeSlugs = quiz ? parseComboSlug(segment, quiz.types.map((t) => t.slug)) : null
  if (!quiz || !typeSlugs) return new Response('Not found', { status: 404 })

  const results = typeSlugs.map((t) => quiz.copy.results[t])
  const names = results.map(shortName)
  const single = results.length === 1
  const title = single ? results[0].name : names.join(' + ')
  const line = single
    ? results[0].summary
    : tieHeading(names, quiz.ui as { tieTwo: string; tieMany: string })

  // Long blended titles get smaller so they never overflow the card.
  const len = title.length
  const nameSize = Math.round(f.name * (len > 50 ? 0.5 : len > 30 ? 0.62 : len > 18 ? 0.8 : 1))

  const [bold, medium, logoBuf] = await Promise.all([
    loadAsset('assets/fonts/montserrat-latin-700-normal.woff'),
    loadAsset('assets/fonts/montserrat-latin-500-normal.woff'),
    loadAsset('public/fuad-logo-ivory.png'),
  ])
  const logoSrc = logoBuf ? `data:image/png;base64,${logoBuf.toString('base64')}` : null
  const logoH = Math.round(f.logo * (138 / 528))
  const quizLink = `${siteConfig.url.replace(/^https?:\/\//, '')}/quiz/${slug}`

  const fonts = [
    ...(medium ? [{ name: 'Montserrat', data: medium, weight: 500 as const, style: 'normal' as const }] : []),
    ...(bold ? [{ name: 'Montserrat', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
  ]

  const headers: Record<string, string> = {
    'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
  }
  if (url.searchParams.get('download')) {
    headers['Content-Disposition'] = `attachment; filename="fuad-${slug}-${segment}-${format}.png"`
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: NAVY,
          color: IVORY,
          fontFamily: 'Montserrat, sans-serif',
          padding: `${f.padTop}px ${f.padX}px ${f.padBottom}px`,
        }}
      >
        <div style={{ display: 'flex' }}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} width={f.logo} height={logoH} alt="" />
          ) : (
            <div style={{ display: 'flex', fontSize: 44, fontWeight: 700 }}>FUAD</div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: f.label,
              fontWeight: 500,
              letterSpacing: 5,
              textTransform: 'uppercase',
              color: SAGE,
            }}
          >
            {quiz.copy.shortTitle}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: nameSize,
              fontWeight: 700,
              lineHeight: 1.08,
              marginTop: Math.round(f.label * 0.9),
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: f.desc,
              fontWeight: 500,
              lineHeight: 1.4,
              color: BEIGE,
              marginTop: Math.round(f.desc * 0.8),
            }}
          >
            {line}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: f.cta, fontWeight: 700, color: SAGE }}>
            {quiz.copy.title}
          </div>
          <div style={{ display: 'flex', fontSize: f.cta, fontWeight: 500, marginTop: 10 }}>{quizLink}</div>
        </div>
      </div>
    ),
    { width: f.w, height: f.h, fonts, headers },
  )
}
