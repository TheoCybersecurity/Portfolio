'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { History, Pencil, RotateCcw, Save, X } from 'lucide-react'
import type { SectionKey } from '@/data/types'
import { SECTIONS, sectionOf } from '@/lib/content/schema'
import { fmtDateTime } from '@/lib/analytics/format'
import { EditError, fetchSection, postEdit, type Snapshot } from './api'
import { OPEN_EDITOR_EVENT } from './EditSectionButton'
import FieldsEditor from './FieldEditor'

const LEAVE = 'Des modifications ne sont pas enregistrées. Les abandonner ?'

/** Panneau d'édition du site, rendu par le serveur uniquement pour les IP d'administration. */
export default function SiteEditor({ initialSection = 'hero' }: { initialSection?: SectionKey }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState<SectionKey>(initialSection)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [value, setValue] = useState<Record<string, unknown>>({})
  const [version, setVersion] = useState(0) // remonte le formulaire après chaque chargement
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)

  const apply = useCallback((s: Snapshot) => {
    setSnapshot(s)
    setValue(s.value)
    setVersion((v) => v + 1)
    setDirty(false)
    setErrors([])
  }, [])

  const run = useCallback(
    async (task: () => Promise<Snapshot>, done?: string) => {
      setBusy(true)
      setErrors([])
      setMessage(null)
      try {
        apply(await task())
        if (done) {
          setMessage(done)
          router.refresh()
        }
      } catch (e) {
        setErrors(e instanceof EditError ? e.errors : ['Serveur injoignable, réessaie.'])
      } finally {
        setBusy(false)
      }
    },
    [apply, router]
  )

  const load = useCallback(
    (s: SectionKey) => {
      setSection(s)
      setSnapshot(null)
      setShowHistory(false)
      void run(() => fetchSection(s))
    },
    [run]
  )

  const openSection = useCallback(
    (s: SectionKey) => {
      if (dirty && !window.confirm(LEAVE)) return
      setOpen(true)
      load(s)
    },
    [dirty, load]
  )

  useEffect(() => {
    const onOpen = (e: Event) => openSection((e as CustomEvent<SectionKey>).detail)
    window.addEventListener(OPEN_EDITOR_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EDITOR_EVENT, onOpen)
  }, [openSection])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const close = () => {
    if (dirty && !window.confirm(LEAVE)) return
    setDirty(false)
    setMessage(null)
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => openSection(initialSection)}
        className="fixed bottom-5 left-5 z-[55] inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 font-mono text-xs font-medium text-white shadow-lg shadow-black/40 hover:bg-accent/90"
      >
        <Pencil size={14} /> Modifier le site
      </button>
    )
  }

  const def = sectionOf(section)!
  return (
    <aside className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-2xl flex-col border-l border-border bg-surface shadow-2xl shadow-black/60" role="dialog" aria-label="Éditeur du site">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <select
          value={section}
          onChange={(e) => openSection(e.target.value as SectionKey)}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 font-display text-sm font-semibold text-text-primary focus:border-accent/60 focus:outline-none"
          aria-label="Section à modifier"
        >
          {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <button type="button" onClick={() => setShowHistory((v) => !v)} className="rounded-lg border border-border p-2 text-text-muted hover:text-text-primary" aria-label="Versions précédentes" title="Versions précédentes"><History size={16} /></button>
        <button type="button" onClick={close} className="rounded-lg border border-border p-2 text-text-muted hover:text-text-primary" aria-label="Fermer"><X size={16} /></button>
      </header>

      {showHistory && snapshot && (
        <div className="max-h-56 overflow-y-auto border-b border-border bg-background/40 px-4 py-3 text-sm">
          {snapshot.history.length === 0 && <p className="text-text-muted">Aucune version précédente pour cette section.</p>}
          <ul className="space-y-1">
            {snapshot.history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-text-muted">Avant le {fmtDateTime(h.ts)}</span>
                <button type="button" disabled={busy} className="font-mono text-xs text-accent hover:underline disabled:opacity-40" onClick={() => {
                  if (window.confirm('Remettre cette version en ligne ?')) void run(() => postEdit({ action: 'restore', section, id: h.id }), 'Version restaurée.')
                }}>Restaurer</button>
              </li>
            ))}
          </ul>
          {snapshot.customized && (
            <button type="button" disabled={busy} className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-text-muted hover:text-rose-400 disabled:opacity-40" onClick={() => {
              if (window.confirm('Revenir au contenu d’origine de cette section ? La version actuelle restera dans l’historique.')) void run(() => postEdit({ action: 'reset', section }), 'Contenu d’origine rétabli.')
            }}><RotateCcw size={12} /> Revenir au contenu d’origine</button>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {snapshot ? (
          <FieldsEditor key={`${section}-${version}`} fields={def.fields} value={value} onChange={(v) => {
            setValue(v)
            setDirty(true)
            setMessage(null)
          }} />
        ) : (
          errors.length === 0 && <p className="text-sm text-text-muted">Chargement…</p>
        )}
      </div>

      <footer className="border-t border-border px-4 py-3">
        {errors.length > 0 && (
          <ul className="mb-2 max-h-28 space-y-0.5 overflow-y-auto text-xs text-rose-400" role="alert">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-text-muted" role="status">{message ?? (dirty ? 'Modifications non enregistrées' : '')}</p>
          <button
            type="button"
            disabled={!dirty || busy}
            onClick={() => void run(() => postEdit({ action: 'save', section, value }), 'Enregistré, le site est à jour.')}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2 font-mono text-xs font-medium text-white hover:bg-accent/90 disabled:opacity-40"
          >
            <Save size={14} /> {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </footer>
    </aside>
  )
}
