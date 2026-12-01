import type { SectionKey } from '@/data/types'
import { ICON_NAMES } from '@/lib/icons'
import { TECH_LOGO_SLUGS } from '@/components/ui/TechLogo'

// Décrit les champs de chaque section : sert au formulaire de l'éditeur ET à la validation du serveur.

export type Option = { value: string; label: string }

export interface Field {
  key: string
  label: string
  kind:
    | 'text' | 'textarea' | 'url' | 'image' | 'pdf' | 'month' | 'select'
    | 'lines'      // liste de textes courts, un par ligne
    | 'paragraphs' // liste de textes longs
    | 'list'       // liste d'objets
    | 'id'         // identifiant unique, généré et masqué
    | 'slug'       // adresse de la page, déduite du titre si vide
  required?: boolean
  help?: string
  options?: Option[]
  suggestions?: string[]
  fields?: Field[]
  itemTitle?: string // champ servant de titre à chaque élément d'une liste
  addLabel?: string
}

const opt = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }))
const icon = (required = true): Field => ({ key: 'icon', label: 'Icône', kind: 'select', required, options: opt(ICON_NAMES) })
const title: Field = { key: 'title', label: 'Titre de la section', kind: 'text', required: true }

const projectFields: Field[] = [
  { key: 'title', label: 'Titre', kind: 'text', required: true },
  { key: 'slug', label: 'Adresse de la page', kind: 'slug', help: 'theo.marescal.fr/projets/… — laisser vide pour la déduire du titre. La modifier change le lien du projet.' },
  {
    key: 'category', label: 'Catégorie', kind: 'select', required: true,
    options: [
      { value: 'Entreprise', label: 'Entreprise' },
      { value: 'Gendarmerie', label: 'Gendarmerie Nationale' },
      { value: 'Personnel', label: 'Projet personnel' },
      { value: 'Scolaire', label: 'Scolaire' },
    ],
  },
  { key: 'year', label: 'Année ou période', kind: 'text', required: true },
  { key: 'shortDescription', label: 'Résumé (carte)', kind: 'textarea', required: true },
  { key: 'fullDescription', label: 'Description complète', kind: 'textarea', required: true },
  { key: 'context', label: 'Contexte & enjeux', kind: 'textarea' },
  { key: 'methodology', label: 'Méthodologie (étapes)', kind: 'paragraphs' },
  { key: 'features', label: 'Réalisations', kind: 'paragraphs' },
  { key: 'stack', label: 'Stack technique', kind: 'lines' },
  { key: 'screenshotPath', label: 'Image du bandeau', kind: 'image', required: true },
  { key: 'screenshotPosition', label: 'Cadrage du bandeau', kind: 'text', help: 'Ex. « center », « top », « center 25% ».' },
  { key: 'cardImagePath', label: 'Image de la carte', kind: 'image', help: 'Par défaut, l’image du bandeau.' },
  {
    key: 'cardImageFit', label: 'Ajustement de l’image de carte', kind: 'select',
    options: [{ value: 'cover', label: 'Remplir (recadrée)' }, { value: 'contain', label: 'Entière' }],
  },
  { key: 'cardImagePosition', label: 'Cadrage de l’image de carte', kind: 'text' },
  { key: 'logoPath', label: 'Logo', kind: 'image' },
  { key: 'liveUrl', label: 'Lien du site', kind: 'url' },
  { key: 'liveUrlLabel', label: 'Libellé du lien', kind: 'text' },
  { key: 'liveUrlNote', label: 'Note sous le lien', kind: 'text' },
  { key: 'demoUrl', label: 'Lien de la démo', kind: 'url' },
  { key: 'demoUrlLabel', label: 'Libellé de la démo', kind: 'text' },
  { key: 'githubUrl', label: 'Lien GitHub', kind: 'url' },
  { key: 'instagramUrl', label: 'Lien Instagram', kind: 'url' },
  { key: 'reportPath', label: 'Rapport PDF', kind: 'pdf' },
  { key: 'reportUnavailableReason', label: 'Rapport indisponible : raison', kind: 'text', help: 'Si rempli, le rapport est verrouillé et cette raison s’affiche au clic.' },
]

const certLinks: Field[] = [
  { key: 'credentialUrl', label: 'Lien de vérification', kind: 'url' },
  { key: 'attestationPath', label: 'Attestation PDF', kind: 'pdf' },
]

export const SECTIONS: { key: SectionKey; label: string; fields: Field[] }[] = [
  {
    key: 'hero', label: 'Accueil',
    fields: [
      { key: 'name', label: 'Nom', kind: 'text', required: true },
      { key: 'role', label: 'Titre', kind: 'text', required: true },
      { key: 'intro', label: 'Présentation', kind: 'textarea', required: true },
      { key: 'highlight', label: 'Phrase mise en avant', kind: 'text', help: 'Laisser vide pour la masquer.' },
      { key: 'highlightButton', label: 'Bouton vers Contact', kind: 'text', help: 'Laisser vide pour le masquer.' },
      {
        key: 'badges', label: 'Pastilles', kind: 'list', itemTitle: 'label', addLabel: 'Ajouter une pastille',
        fields: [
          { key: 'label', label: 'Texte', kind: 'text', required: true },
          {
            key: 'color', label: 'Couleur', kind: 'select', required: true,
            options: [
              { value: 'accent', label: 'Bleu' }, { value: 'emerald', label: 'Vert' },
              { value: 'amber', label: 'Orange' }, { value: 'neutral', label: 'Neutre' },
            ],
          },
          { key: 'icon', label: 'Icône', kind: 'select', options: [{ value: 'Pulse', label: 'Point clignotant' }, ...opt(ICON_NAMES)] },
        ],
      },
      { key: 'ctaLabel', label: 'Bouton principal', kind: 'text', required: true },
      { key: 'cvLabel', label: 'Bouton CV', kind: 'text', required: true },
      { key: 'cvPath', label: 'CV (PDF)', kind: 'pdf', required: true },
    ],
  },
  {
    key: 'about', label: 'À propos',
    fields: [
      title,
      { key: 'photoPath', label: 'Photo', kind: 'image', required: true },
      { key: 'highlightTitle', label: 'Encadré : titre', kind: 'text', required: true },
      { key: 'highlightSubtitle', label: 'Encadré : sous-titre', kind: 'text', required: true },
      { key: 'bio', label: 'Biographie', kind: 'paragraphs' },
      { key: 'chips', label: 'Étiquettes', kind: 'lines', help: '« {age} » est remplacé par ton âge actuel.' },
      {
        key: 'stats', label: 'Chiffres clés', kind: 'list', itemTitle: 'label', addLabel: 'Ajouter un chiffre',
        fields: [
          { key: 'value', label: 'Valeur', kind: 'text', required: true, help: '« {certifications} » et « {projets} » sont remplacés par leur nombre.' },
          { key: 'label', label: 'Libellé', kind: 'text', required: true },
          icon(),
        ],
      },
    ],
  },
  {
    key: 'skills', label: 'Compétences',
    fields: [
      title,
      {
        key: 'items', label: 'Catégories', kind: 'list', itemTitle: 'label', addLabel: 'Ajouter une catégorie',
        fields: [
          { key: 'id', label: '', kind: 'id' },
          { key: 'label', label: 'Nom', kind: 'text', required: true },
          icon(),
          {
            key: 'skills', label: 'Compétences', kind: 'list', itemTitle: 'name', addLabel: 'Ajouter une compétence',
            fields: [
              { key: 'name', label: 'Nom', kind: 'text', required: true },
              { key: 'slug', label: 'Logo intégré', kind: 'select', options: opt(TECH_LOGO_SLUGS) },
              { key: 'imagePath', label: 'Ou image', kind: 'image', help: 'Sans logo ni image, la compétence s’affiche dans « Notions ».' },
            ],
          },
        ],
      },
    ],
  },
  {
    key: 'projects', label: 'Projets',
    fields: [
      title,
      { key: 'intro', label: 'Introduction', kind: 'textarea', required: true },
      { key: 'items', label: 'Projets', kind: 'list', itemTitle: 'title', addLabel: 'Ajouter un projet', fields: projectFields },
    ],
  },
  {
    key: 'experience', label: 'Formations & Expériences',
    fields: [
      title,
      {
        key: 'items', label: 'Formations et expériences', kind: 'list', itemTitle: 'role', addLabel: 'Ajouter une formation ou expérience',
        fields: [
          { key: 'id', label: '', kind: 'id' },
          { key: 'role', label: 'Intitulé', kind: 'text', required: true },
          { key: 'roleUrl', label: 'Lien de l’intitulé', kind: 'url' },
          { key: 'organization', label: 'Organisme', kind: 'text', required: true },
          { key: 'location', label: 'Lieu', kind: 'text', required: true },
          { key: 'startDate', label: 'Début', kind: 'month', required: true },
          { key: 'endDate', label: 'Fin', kind: 'month', help: 'Sans date de fin, « depuis … » est affiché.' },
          {
            key: 'type', label: 'Type', kind: 'select', required: true,
            options: [
              { value: 'etudes', label: 'Études' }, { value: 'alternance', label: 'Alternance' }, { value: 'stage', label: 'Stage' },
              { value: 'emploi', label: 'Emploi' }, { value: 'reserve', label: 'Réserve' },
            ],
          },
          { key: 'descriptions', label: 'Description', kind: 'paragraphs' },
          { key: 'tags', label: 'Mots-clés', kind: 'lines' },
        ],
      },
    ],
  },
  {
    key: 'certifications', label: 'Certifications',
    fields: [
      title,
      {
        key: 'items', label: 'Certifications', kind: 'list', itemTitle: 'title', addLabel: 'Ajouter une certification',
        fields: [
          { key: 'id', label: '', kind: 'id' },
          { key: 'title', label: 'Intitulé', kind: 'text', required: true },
          {
            key: 'issuer', label: 'Organisation', kind: 'text', required: true,
            help: 'Sert au tri : utiliser exactement le même nom pour une même organisation.',
            suggestions: [
              'Amazon Web Services (AWS)', 'ANSSI', 'Cisco Networking Academy', 'Claude Academy', 'CNIL',
              'Croix-Rouge Française', 'Gendarmerie Nationale', 'Stormshield',
            ],
          },
          { key: 'date', label: 'Date affichée', kind: 'text', required: true, help: 'Ex. « 26 nov 2026 ».' },
          { key: 'startDate', label: 'Première obtention', kind: 'text', help: 'Si la certification a été renouvelée.' },
          {
            key: 'status', label: 'Statut', kind: 'select', required: true,
            options: [{ value: 'obtained', label: 'Obtenue' }, { value: 'in_progress', label: 'En cours' }],
          },
          {
            key: 'category', label: 'Thème', kind: 'select', required: true,
            options: [
              { value: 'ia', label: 'Intelligence artificielle' }, { value: 'cloud', label: 'Cloud' },
              { value: 'cybersecurite', label: 'Cybersécurité' }, { value: 'conformite', label: 'Conformité' },
              { value: 'premiers_secours', label: 'Premiers secours' }, { value: 'concours', label: 'Concours' },
            ],
          },
          ...certLinks,
          { key: 'logoPath', label: 'Logo de l’organisation', kind: 'image', help: 'Inutile pour les organisations déjà connues du site.' },
          { key: 'logoSlug', label: 'Ou logo intégré', kind: 'select', options: opt(TECH_LOGO_SLUGS) },
          {
            key: 'obtentions', label: 'Obtentions multiples', kind: 'list', itemTitle: 'date', addLabel: 'Ajouter une obtention',
            fields: [{ key: 'date', label: 'Date', kind: 'text', required: true }, ...certLinks],
          },
        ],
      },
    ],
  },
  {
    key: 'reports', label: 'Rapports',
    fields: [
      title,
      {
        key: 'items', label: 'Rapports', kind: 'list', itemTitle: 'title', addLabel: 'Ajouter un rapport',
        fields: [
          { key: 'id', label: '', kind: 'id' },
          { key: 'title', label: 'Titre', kind: 'text', required: true },
          { key: 'context', label: 'Cadre', kind: 'text', required: true },
          { key: 'date', label: 'Date', kind: 'text', required: true },
          { key: 'filePath', label: 'Fichier PDF', kind: 'pdf', required: true },
          { key: 'unavailableReason', label: 'Indisponible : raison', kind: 'text', help: 'Si rempli, le rapport est verrouillé et cette raison s’affiche au clic.' },
        ],
      },
    ],
  },
  {
    key: 'contact', label: 'Contact',
    fields: [
      title,
      { key: 'intro', label: 'Introduction', kind: 'textarea', required: true },
      { key: 'text', label: 'Texte des réseaux', kind: 'textarea', required: true },
      {
        key: 'socials', label: 'Liens et réseaux', kind: 'list', itemTitle: 'label', addLabel: 'Ajouter un lien',
        fields: [
          { key: 'label', label: 'Texte', kind: 'text', required: true },
          { key: 'href', label: 'Lien', kind: 'url', required: true, help: 'Pour un e-mail : mailto:adresse. Repris aussi dans l’accueil et le pied de page.' },
          icon(),
        ],
      },
    ],
  },
]

export const sectionOf = (key: string) => SECTIONS.find((s) => s.key === key)

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}
