import fs from 'node:fs'
import path from 'node:path'
import type { SectionKey, SiteContent } from '@/data/types'
import { BIRTH_DATE } from '@/data/about'
import { getAge } from '@/lib/utils'
import { DEFAULT_CONTENT } from './defaults'
import { SECTIONS, sectionOf } from './schema'
import { validateFields } from './validate'

/**
 * Contenu modifié depuis l'éditeur : /app/data/content.json (une clé par section modifiée),
 * hors de l'image Docker, donc conservé d'un déploiement à l'autre. Une section absente
 * du fichier utilise le contenu d'origine de src/data.
 */
const DIR = path.dirname(process.env.ANALYTICS_DB_PATH || path.join(process.cwd(), 'data', 'analytics.db'))
const FILE = path.join(DIR, 'content.json')
const HISTORY = path.join(DIR, 'content-history')
export const UPLOADS = path.join(DIR, 'uploads')
const HISTORY_PER_SECTION = 40

type Stored = Partial<Record<SectionKey, unknown>>

function readStored(): Stored {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as Stored
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('[content] lecture', e)
    return {}
  }
}

let cache: { mtime: number; content: SiteContent; customized: SectionKey[] } | null = null

function load() {
  let mtime = 0
  try {
    mtime = fs.statSync(FILE).mtimeMs
  } catch {}
  if (cache?.mtime === mtime) return cache

  const stored = readStored()
  const content: Record<string, unknown> = { ...DEFAULT_CONTENT }
  const customized: SectionKey[] = []
  for (const s of SECTIONS) {
    if (stored[s.key] === undefined) continue
    const { value, errors } = validateFields(s.fields, stored[s.key])
    if (errors.length) {
      console.error(`[content] section ${s.key} ignorée`, errors)
      continue
    }
    content[s.key] = value
    customized.push(s.key)
  }
  cache = { mtime, content: content as unknown as SiteContent, customized }
  return cache
}

export const getContent = (): SiteContent => load().content
export const getCustomized = (): SectionKey[] => load().customized

/** Remplace {age}, {certifications} et {projets} par leur valeur actuelle. */
export function fillPlaceholders(text: string, c: SiteContent): string {
  return text
    .replaceAll('{age}', String(getAge(BIRTH_DATE)))
    .replaceAll('{certifications}', String(c.certifications.items.filter((x) => x.status === 'obtained').length))
    .replaceAll('{projets}', String(c.projects.items.length))
}

function write(stored: Stored) {
  fs.mkdirSync(DIR, { recursive: true })
  const tmp = `${FILE}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(stored, null, 2))
  fs.renameSync(tmp, FILE)
  cache = null
}

export interface HistoryEntry {
  id: string
  ts: number
}

const entryPattern = (section: string) => new RegExp(`^(\\d{13})-${section}\\.json$`)

export function getHistory(section: SectionKey): HistoryEntry[] {
  let names: string[] = []
  try {
    names = fs.readdirSync(HISTORY)
  } catch {}
  return names
    .map((id) => ({ id, m: entryPattern(section).exec(id) }))
    .filter((x) => x.m)
    .map((x) => ({ id: x.id, ts: Number(x.m![1]) }))
    .sort((a, b) => b.ts - a.ts)
}

/** Archive la version en cours (« null » = contenu d'origine) avant de la remplacer. */
function replace(section: SectionKey, value: unknown) {
  const stored = readStored()
  fs.mkdirSync(HISTORY, { recursive: true })
  fs.writeFileSync(path.join(HISTORY, `${Date.now()}-${section}.json`), JSON.stringify(stored[section] ?? null))
  for (const old of getHistory(section).slice(HISTORY_PER_SECTION)) fs.rmSync(path.join(HISTORY, old.id), { force: true })
  if (value === null) delete stored[section]
  else stored[section] = value
  write(stored)
}

export function saveSection(section: SectionKey, input: unknown): string[] {
  const { value, errors } = validateFields(sectionOf(section)!.fields, input)
  if (errors.length === 0) replace(section, value)
  return errors
}

export function resetSection(section: SectionKey) {
  replace(section, null)
}

export function restoreSection(section: SectionKey, id: string): string[] {
  if (!getHistory(section).some((h) => h.id === id)) return ['Version introuvable']
  const value: unknown = JSON.parse(fs.readFileSync(path.join(HISTORY, id), 'utf8'))
  if (value === null) {
    replace(section, null)
    return []
  }
  return saveSection(section, value)
}
