'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Building2, CalendarDays } from 'lucide-react'
import FadeInWhenVisible, { staggerContainer, staggerItem } from '@/components/ui/FadeInWhenVisible'
import CertBadge from '@/components/ui/CertBadge'
import { cn } from '@/lib/utils'
import type { Certification } from '@/data/types'

const SHORT_NAMES: Record<string, string> = {
  'Amazon Web Services (AWS)': 'AWS',
  'Cisco Networking Academy': 'Cisco',
}
const shortName = (issuer: string) => SHORT_NAMES[issuer] ?? issuer

type Sort = 'date' | 'issuer'

export default function Certifications({ title, items }: { title: string; items: Certification[] }) {
  const [filter, setFilter] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('date')

  const issuers = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of items) counts.set(c.issuer, (counts.get(c.issuer) ?? 0) + 1)
    return [...counts].sort(([a], [b]) => shortName(a).localeCompare(shortName(b), 'fr'))
  }, [items])

  // Filtre devenu sans objet (organisation renommée dans l'éditeur) : on réaffiche tout.
  const active = filter && issuers.some(([i]) => i === filter) ? filter : null
  const shown = active ? items.filter((c) => c.issuer === active) : items
  const groups: { issuer: string | null; certs: Certification[] }[] =
    sort === 'issuer'
      ? issuers
          .map(([issuer]) => ({ issuer, certs: shown.filter((c) => c.issuer === issuer) }))
          .filter((g) => g.certs.length > 0)
      : [{ issuer: null, certs: shown }]

  const pill = (selected: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors duration-150',
      selected
        ? 'bg-accent/15 border-accent/50 text-accent'
        : 'bg-surface border-border text-text-muted hover:border-accent/40 hover:text-text-primary'
    )

  return (
    <section id="certifications" className="py-24 bg-background-secondary">
      <div className="max-w-6xl mx-auto px-6">
        <FadeInWhenVisible>
          <div className="flex items-center gap-3 mb-8">
            <span className="font-mono text-accent text-sm">05.</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-text-primary">
              {title}
            </h2>
            <div className="flex-1 h-px bg-border ml-4 hidden md:block" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par organisation">
              <button type="button" onClick={() => setFilter(null)} aria-pressed={!active} className={pill(!active)}>
                Toutes <span className="opacity-60">{items.length}</span>
              </button>
              {issuers.map(([issuer, n]) => (
                <button
                  key={issuer}
                  type="button"
                  onClick={() => setFilter(issuer)}
                  aria-pressed={active === issuer}
                  className={pill(active === issuer)}
                  title={issuer}
                >
                  {shortName(issuer)} <span className="opacity-60">{n}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2 flex-shrink-0" role="group" aria-label="Trier les certifications">
              <button type="button" onClick={() => setSort('date')} aria-pressed={sort === 'date'} className={pill(sort === 'date')}>
                <CalendarDays size={12} /> Par date
              </button>
              <button type="button" onClick={() => setSort('issuer')} aria-pressed={sort === 'issuer'} className={pill(sort === 'issuer')}>
                <Building2 size={12} /> Par organisation
              </button>
            </div>
          </div>
        </FadeInWhenVisible>

        {/* La clé relance l'animation d'apparition à chaque changement de filtre ou de tri. */}
        <div key={`${sort}-${active ?? ''}`} className="space-y-10">
          {groups.map((g) => (
            <div key={g.issuer ?? 'all'}>
              {g.issuer && (
                <h3 className="mb-4 font-display font-semibold text-text-primary">
                  {g.issuer}
                  <span className="ml-2 font-mono text-xs text-text-muted/60">{g.certs.length}</span>
                </h3>
              )}
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
              >
                {g.certs.map((cert) => (
                  <motion.div key={cert.id} variants={staggerItem} className="h-full">
                    <CertBadge cert={cert} />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
