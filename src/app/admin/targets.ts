import { getContent } from '@/lib/content/store'

/** Pages vers lesquelles un lien de campagne peut pointer. */
export function campaignTargets(): { path: string; label: string }[] {
  return [
    { path: '/', label: 'Accueil' },
    ...getContent().projects.items.map((p) => ({ path: `/projets/${p.slug}`, label: `Projet — ${p.title}` })),
  ]
}
