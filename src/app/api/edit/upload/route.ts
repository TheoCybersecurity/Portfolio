import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { NextResponse, type NextRequest } from 'next/server'
import { canEdit } from '@/lib/content/guard'
import { slugify } from '@/lib/content/schema'
import { UPLOADS } from '@/lib/content/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_IMAGE = 15 * 1024 * 1024
const MAX_PDF = 90 * 1024 * 1024 // Cloudflare refuse au-delà de 100 Mo

/** Type déduit du contenu réel du fichier, jamais de son nom. Le SVG est refusé (peut contenir du script). */
function sniff(b: Buffer): string | null {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  if (/^GIF8[79]a/.test(b.subarray(0, 6).toString('latin1'))) return 'gif'
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf'
  return null
}

export async function POST(req: NextRequest) {
  if (!canEdit(req, true)) return new NextResponse('Not found', { status: 404 })
  const fail = (message: string, status = 422) => NextResponse.json({ errors: [message] }, { status })
  if (Number(req.headers.get('content-length') ?? 0) > MAX_PDF + 1024 * 1024) return fail('Fichier trop volumineux', 413)

  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  const kind = form?.get('kind')
  if (!(file instanceof File)) return fail('Aucun fichier reçu', 400)

  const buf = Buffer.from(await file.arrayBuffer())
  const ext = sniff(buf)
  if (kind === 'pdf' ? ext !== 'pdf' : !ext || ext === 'pdf') {
    return fail(kind === 'pdf' ? 'Le fichier n’est pas un PDF' : 'Image attendue (PNG, JPEG, WebP ou GIF)')
  }
  if (buf.length > (ext === 'pdf' ? MAX_PDF : MAX_IMAGE)) return fail('Fichier trop volumineux')

  const base = slugify(path.parse(file.name).name) || 'fichier'
  const name = `${base}-${randomBytes(4).toString('hex')}.${ext}`
  fs.mkdirSync(UPLOADS, { recursive: true })
  fs.writeFileSync(path.join(UPLOADS, name), buf, { flag: 'wx' })
  return NextResponse.json({ path: `/uploads/${name}` })
}
