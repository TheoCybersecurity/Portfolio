'use client'

import { useId, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronRight, Copy, FileText, Plus, Trash2, Upload, X } from 'lucide-react'
import type { Field } from '@/lib/content/schema'
import { EditError, uploadFile } from './api'

type Obj = Record<string, unknown>

const inputCls =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/40 focus:border-accent/60 focus:outline-none'
const iconBtn = 'rounded-md p-1.5 text-text-muted hover:bg-white/5 hover:text-text-primary disabled:opacity-25 disabled:pointer-events-none'
const addBtn =
  'inline-flex items-center gap-1.5 rounded-lg border border-dashed border-accent/40 px-3 py-1.5 font-mono text-xs text-accent hover:bg-accent/10'

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

function emptyItem(fields: Field[]): Obj {
  const o: Obj = {}
  for (const f of fields) {
    if (f.kind === 'lines' || f.kind === 'paragraphs' || f.kind === 'list') o[f.key] = []
    else if (f.kind === 'month') o[f.key] = null
    else if (f.kind === 'select' && f.required) o[f.key] = f.options![0].value
    else o[f.key] = ''
  }
  return o
}

function move<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/* Deux listes plutôt que <input type="month">, que Safari sur Mac n'affiche pas comme un sélecteur. */
function MonthInput({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const [y, m] = value ? value.split('-') : ['', '']
  const now = new Date().getFullYear()
  const years = Array.from({ length: 30 }, (_, i) => String(now + 6 - i))
  if (y && !years.includes(y)) years.push(y)
  const set = (year: string, month: string) => onChange(year ? `${year}-${month || '01'}-01` : null)
  return (
    <div className="flex gap-2">
      <select className={inputCls} value={m} disabled={!y} onChange={(e) => set(y, e.target.value)} aria-label="Mois">
        {!y && <option value="">—</option>}
        {MONTHS.map((name, i) => (
          <option key={name} value={String(i + 1).padStart(2, '0')}>{name}</option>
        ))}
      </select>
      <select className={inputCls} value={y} onChange={(e) => set(e.target.value, m)} aria-label="Année">
        <option value="">Aucune</option>
        {years.map((year) => <option key={year} value={year}>{year}</option>)}
      </select>
    </div>
  )
}

function FileInput({ id, field, value, onChange }: { id: string; field: Field; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isImage = field.kind === 'image'

  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      onChange(await uploadFile(file, isImage ? 'image' : 'pdf'))
    } catch (e) {
      setError(e instanceof EditError ? e.message : 'Envoi impossible, réessaie.')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        {value && (isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-10 w-14 flex-shrink-0 rounded border border-border bg-white/5 object-contain" />
        ) : (
          <a href={value} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 rounded border border-border p-2 text-accent" aria-label="Ouvrir le PDF"><FileText size={18} /></a>
        ))}
        <input id={id} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder={isImage ? '/projects/…' : '/reports/….pdf'} />
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 font-mono text-xs text-text-muted hover:text-text-primary disabled:opacity-50">
          <Upload size={13} /> {busy ? 'Envoi…' : 'Envoyer'}
        </button>
        <input ref={input} type="file" hidden accept={isImage ? 'image/png,image/jpeg,image/webp,image/gif' : 'application/pdf'} onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  )
}

function ParagraphsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((p, i) => (
        <div key={i} className="flex gap-1.5">
          <textarea className={inputCls} rows={Math.min(8, Math.max(2, Math.ceil(p.length / 70)))} value={p} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
          <div className="flex flex-col">
            <button type="button" className={iconBtn} disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))} aria-label="Monter"><ArrowUp size={13} /></button>
            <button type="button" className={iconBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))} aria-label="Descendre"><ArrowDown size={13} /></button>
            <button type="button" className={iconBtn} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Retirer"><X size={13} /></button>
          </div>
        </div>
      ))}
      <button type="button" className={addBtn} onClick={() => onChange([...value, ''])}><Plus size={13} /> Ajouter</button>
    </div>
  )
}

/* Texte local : sans lui, retirer les lignes vides à chaque frappe empêcherait d'en commencer une nouvelle. */
function LinesInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join('\n'))
  return (
    <textarea
      className={inputCls}
      rows={Math.min(14, Math.max(3, text.split('\n').length))}
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean))
      }}
    />
  )
}

let nextKey = 0

function ListInput({ field, value, onChange }: { field: Field; value: Obj[]; onChange: (v: Obj[]) => void }) {
  // Clés stables : l'état d'un élément (déplié, texte en cours) le suit quand il est déplacé.
  const [keys, setKeys] = useState<number[]>(() => value.map(() => nextKey++))
  const [open, setOpen] = useState<number | null>(null)
  const fields = field.fields ?? []

  const update = (items: Obj[], k: number[]) => {
    setKeys(k)
    onChange(items)
  }
  const insert = (index: number, item: Obj) => {
    const key = nextKey++
    update([...value.slice(0, index), item, ...value.slice(index)], [...keys.slice(0, index), key, ...keys.slice(index)])
    setOpen(key)
  }
  const reorder = (from: number, to: number) => update(move(value, from, to), move(keys, from, to))
  const duplicate = (i: number) => {
    const copy = structuredClone(value[i])
    for (const f of fields) if (f.kind === 'id' || f.kind === 'slug') copy[f.key] = ''
    if (field.itemTitle) copy[field.itemTitle] = `${String(copy[field.itemTitle] ?? '')} (copie)`
    insert(i + 1, copy)
  }

  return (
    <div className="space-y-2">
      <button type="button" className={addBtn} onClick={() => insert(0, emptyItem(fields))}><Plus size={13} /> {field.addLabel ?? 'Ajouter'}</button>
      {value.map((item, i) => {
        const key = keys[i]
        const isOpen = open === key
        const name = field.itemTitle ? String(item[field.itemTitle] ?? '') : ''
        return (
          <div key={key} className="rounded-lg border border-border bg-background-secondary/50">
            <div className="flex items-center gap-1 p-1.5">
              <button type="button" onClick={() => setOpen(isOpen ? null : key)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm text-text-primary hover:text-accent">
                <ChevronRight size={14} className={`flex-shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                <span className="truncate">{name || <em className="text-text-muted">Nouveau</em>}</span>
              </button>
              <button type="button" className={iconBtn} disabled={i === 0} onClick={() => reorder(i, i - 1)} aria-label="Monter"><ArrowUp size={14} /></button>
              <button type="button" className={iconBtn} disabled={i === value.length - 1} onClick={() => reorder(i, i + 1)} aria-label="Descendre"><ArrowDown size={14} /></button>
              <button type="button" className={iconBtn} onClick={() => duplicate(i)} aria-label="Dupliquer"><Copy size={14} /></button>
              <button
                type="button"
                className={`${iconBtn} hover:!text-rose-400`}
                aria-label="Supprimer"
                onClick={() => {
                  if (window.confirm(`Retirer « ${name || 'cet élément'} » ?`)) update(value.filter((_, j) => j !== i), keys.filter((_, j) => j !== i))
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
            {isOpen && (
              <div className="border-t border-border p-3">
                <FieldsEditor fields={fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function FieldControl({ field, value, onChange, id }: { field: Field; value: unknown; onChange: (v: unknown) => void; id: string }) {
  const text = typeof value === 'string' ? value : ''
  switch (field.kind) {
    case 'textarea':
      return <textarea id={id} className={inputCls} rows={Math.min(12, Math.max(3, Math.ceil(text.length / 70)))} value={text} onChange={(e) => onChange(e.target.value)} />
    case 'select':
      return (
        <select id={id} className={inputCls} value={text} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
    case 'month':
      return <MonthInput value={typeof value === 'string' && value ? value : null} onChange={onChange} />
    case 'image':
    case 'pdf':
      return <FileInput id={id} field={field} value={text} onChange={onChange} />
    case 'lines':
      return <LinesInput value={(value as string[]) ?? []} onChange={onChange} />
    case 'paragraphs':
      return <ParagraphsInput value={(value as string[]) ?? []} onChange={onChange} />
    case 'list':
      return <ListInput field={field} value={(value as Obj[]) ?? []} onChange={onChange} />
    default:
      return (
        <>
          <input id={id} className={inputCls} value={text} onChange={(e) => onChange(e.target.value)} list={field.suggestions ? `${id}-s` : undefined} placeholder={field.kind === 'url' ? 'https://…' : undefined} />
          {field.suggestions && (
            <datalist id={`${id}-s`}>{field.suggestions.map((s) => <option key={s} value={s} />)}</datalist>
          )}
        </>
      )
  }
}

export default function FieldsEditor({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  const base = useId()
  return (
    <div className="space-y-4">
      {fields.filter((f) => f.kind !== 'id').map((f) => (
        <div key={f.key}>
          <label htmlFor={`${base}-${f.key}`} className="mb-1 block font-mono text-xs text-text-muted">
            {f.label}
            {f.required && <span className="text-accent"> *</span>}
          </label>
          <FieldControl id={`${base}-${f.key}`} field={f} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
          {f.help && <p className="mt-1 text-[11px] leading-snug text-text-muted/60">{f.help}</p>}
        </div>
      ))}
    </div>
  )
}
