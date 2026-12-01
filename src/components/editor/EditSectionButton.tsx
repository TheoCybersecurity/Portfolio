'use client'

import { Pencil } from 'lucide-react'
import type { SectionKey } from '@/data/types'

export const OPEN_EDITOR_EVENT = 'open-site-editor'

export default function EditSectionButton({ section, label }: { section: SectionKey; label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent<SectionKey>(OPEN_EDITOR_EVENT, { detail: section }))}
      className="absolute top-20 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-background/90 px-3 py-1.5 font-mono text-xs text-accent hover:bg-accent/15 transition-colors"
      aria-label={`Modifier la section ${label}`}
    >
      <Pencil size={12} />
      Modifier
    </button>
  )
}
