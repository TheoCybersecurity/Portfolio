import type { HeroContent } from './types'

export const hero: HeroContent = {
  name: 'Théo Marescal',
  role: "Administrateur d'Infrastructures Sécurisées",
  intro:
    "Je conçois, sécurise et supervise des infrastructures — du réseau segmenté au bastion d'administration, jusqu'aux applications que j'héberge moi-même.",
  highlight: 'Je recherche activement une entreprise pour réaliser mon stage de Mastère.',
  highlightButton: 'Me contacter',
  ctaLabel: 'Explorer mes projets',
  cvLabel: 'Mon CV',
  cvPath: '/cv-theo-marescal.pdf',
  badges: [
    { label: 'Mastère AICIS', color: 'emerald', icon: 'Pulse' },
    { label: 'Réserviste Gendarmerie Nationale', color: 'accent' },
    { label: 'Carcassonne (11)', color: 'neutral', icon: 'MapPin' },
    { label: 'Recherche de stage', color: 'amber', icon: 'Briefcase' },
  ],
}
