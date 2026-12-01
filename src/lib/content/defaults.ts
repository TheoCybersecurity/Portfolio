import type { SiteContent } from '@/data/types'
import { about } from '@/data/about'
import { certifications } from '@/data/certifications'
import { contact } from '@/data/contact'
import { experiences } from '@/data/experience'
import { hero } from '@/data/hero'
import { projects } from '@/data/projects'
import { reports } from '@/data/reports'
import { skillCategories } from '@/data/skills'

/** Contenu d'origine, utilisé pour chaque section jamais modifiée depuis l'éditeur. */
export const DEFAULT_CONTENT: SiteContent = {
  hero,
  about,
  skills: { title: 'Compétences', items: skillCategories },
  projects: {
    title: 'Projets',
    intro: 'Des projets concrets réalisés en environnement professionnel, personnel et scolaire.',
    items: projects,
  },
  experience: { title: 'Formations & Expériences', items: experiences },
  certifications: { title: 'Certifications', items: certifications },
  reports: { title: 'Rapports', items: reports },
  contact,
}
