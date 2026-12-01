import { NextResponse, type NextRequest } from 'next/server'
import type { SectionKey } from '@/data/types'
import { canEdit } from '@/lib/content/guard'
import { sectionOf } from '@/lib/content/schema'
import { getContent, getCustomized, getHistory, resetSection, restoreSection, saveSection } from '@/lib/content/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY = 1024 * 1024
const notFound = () => new NextResponse('Not found', { status: 404 })
const sectionParam = (v: unknown): SectionKey | null =>
  typeof v === 'string' && sectionOf(v) ? (v as SectionKey) : null

const snapshot = (section: SectionKey) => ({
  value: getContent()[section],
  customized: getCustomized().includes(section),
  history: getHistory(section),
})

export async function GET(req: NextRequest) {
  if (!canEdit(req, false)) return notFound()
  const section = sectionParam(req.nextUrl.searchParams.get('section'))
  if (!section) return NextResponse.json({ errors: ['Section inconnue'] }, { status: 400 })
  return NextResponse.json(snapshot(section), { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: NextRequest) {
  if (!canEdit(req, true)) return notFound()
  const text = await req.text()
  if (text.length > MAX_BODY) return NextResponse.json({ errors: ['Contenu trop volumineux'] }, { status: 413 })

  let body: Record<string, unknown>
  try {
    body = JSON.parse(text) as Record<string, unknown>
  } catch {
    return NextResponse.json({ errors: ['Requête illisible'] }, { status: 400 })
  }
  const section = sectionParam(body?.section)
  if (!section) return NextResponse.json({ errors: ['Section inconnue'] }, { status: 400 })

  let errors: string[]
  if (body.action === 'save') errors = saveSection(section, body.value)
  else if (body.action === 'restore') errors = restoreSection(section, String(body.id))
  else if (body.action === 'reset') {
    resetSection(section)
    errors = []
  } else errors = ['Action inconnue']

  if (errors.length) return NextResponse.json({ errors }, { status: 422 })
  return NextResponse.json(snapshot(section))
}
