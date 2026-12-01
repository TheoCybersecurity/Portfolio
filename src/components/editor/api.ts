import type { SectionKey } from '@/data/types'

export interface Snapshot {
  value: Record<string, unknown>
  customized: boolean
  history: { id: string; ts: number }[]
}

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => null)) as (T & { errors?: string[] }) | null
  if (!res.ok || !data) {
    throw new EditError(data?.errors ?? [res.status === 404 ? 'Accès refusé : l’éditeur n’est disponible que depuis ton réseau.' : `Erreur ${res.status}`])
  }
  return data
}

export class EditError extends Error {
  constructor(public errors: string[]) {
    super(errors.join('\n'))
  }
}

export const fetchSection = (section: SectionKey) =>
  fetch(`/api/edit?section=${section}`, { cache: 'no-store' }).then((r) => parse<Snapshot>(r))

export const postEdit = (body: object) =>
  fetch('/api/edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Edit': '1' },
    body: JSON.stringify(body),
  }).then((r) => parse<Snapshot>(r))

const MAX_SIDE = 2400

/** Réencode l'image : retire ses métadonnées (GPS, appareil…) et réduit les très grandes photos. */
async function cleanImage(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file)
  const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * ratio)
  canvas.height = Math.round(bitmap.height * ratio)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const type = file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg'
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.88))
  if (!blob) throw new Error('conversion impossible')
  return new File([blob], file.name, { type: blob.type })
}

export async function uploadFile(file: File, kind: 'image' | 'pdf'): Promise<string> {
  let payload = file
  if (kind === 'image') {
    try {
      payload = await cleanImage(file)
    } catch {
      throw new EditError(['Image illisible : utiliser un fichier PNG, JPEG, WebP ou GIF.'])
    }
  }
  const form = new FormData()
  form.set('kind', kind)
  form.set('file', payload)
  const res = await fetch('/api/edit/upload', { method: 'POST', headers: { 'X-Edit': '1' }, body: form })
  return (await parse<{ path: string }>(res)).path
}
