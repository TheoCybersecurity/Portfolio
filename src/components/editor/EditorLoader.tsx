'use client'

import dynamic from 'next/dynamic'
import type { SectionKey } from '@/data/types'

// Chargé à la demande : le code de l'éditeur n'est jamais téléchargé par les visiteurs.
const SiteEditor = dynamic(() => import('./SiteEditor'), { ssr: false })

export default function EditorLoader({ initialSection }: { initialSection?: SectionKey }) {
  return <SiteEditor initialSection={initialSection} />
}
