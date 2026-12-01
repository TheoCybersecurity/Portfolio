import fs from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { NextResponse } from 'next/server'
import { UPLOADS } from '@/lib/content/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' }

/** Images envoyées depuis l'éditeur (les PDF passent par /api/dl, qui journalise les ouvertures). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const m = /^[a-z0-9-]+\.(png|jpg|webp|gif)$/.exec(name)
  const full = path.join(UPLOADS, name)
  if (!m || !fs.existsSync(full)) return new NextResponse('Not found', { status: 404 })
  return new NextResponse(Readable.toWeb(fs.createReadStream(full)) as ReadableStream, {
    headers: {
      'Content-Type': TYPES[m[1]],
      'Content-Length': String(fs.statSync(full).size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
