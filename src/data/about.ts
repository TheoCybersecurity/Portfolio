import type { AboutContent } from './types'

/** Date de naissance (ISO) — sert au calcul automatique de l'âge affiché. */
export const BIRTH_DATE = '2005-11-09'

export const about: AboutContent = {
  title: 'À propos',
  photoPath: '/photo-theo.jpg',
  highlightTitle: 'Mastère AICIS — Lycée Jules Fil Carcassonne',
  highlightSubtitle: 'Architecte Infrastructures Cloud & Industries Sécurisées',
  chips: [
    '{age} ans',
    'BTS CIEL',
    'Titre Professionnel AIS',
    'Mastère AICIS',
    'Réserviste Gendarmerie Nationale',
    'Carcassonne (11)',
  ],
  stats: [
    { value: 'Raspberry Pi', label: 'Serveur auto-hébergé', icon: 'Server' },
    { value: '{certifications}', label: 'Certifications', icon: 'Award' },
    { value: '1 an', label: 'Alternance Gendarmerie', icon: 'Briefcase' },
    { value: '+10', label: 'Projets réalisés', icon: 'FolderGit2' },
  ],
  bio: [
    'Passionné d\'informatique depuis le collège, j\'ai obtenu le Titre Professionnel Administrateur d\'Infrastructures Sécurisées au Lycée Jules Fil de Carcassonne, et je poursuis aujourd\'hui mon parcours au sein du Mastère Architecte Infrastructures Cloud & Industries Sécurisées (AICIS), dans ce même établissement — ponctué de 3 stages en entreprise sur l\'année.',
    'Lors de mon alternance à la SOLC du GGD11, j\'ai conduit des projets concrets : station blanche de décontamination USB, infrastructure réseau sécurisée pour collectivités et PME, plateforme de simulation de phishing avec SSO intégré.',
    'Réserviste opérationnel à la Gendarmerie Nationale et admin de ma propre infrastructure auto-hébergée sur Raspberry Pi, je continue de développer mes compétences à travers des projets personnels variés.',
  ],
}
