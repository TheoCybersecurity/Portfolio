import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import type { SectionKey } from '@/data/types'
import { getClientIp, isAdminIp } from '@/lib/admin'
import { sectionOf } from '@/lib/content/schema'
import { fillPlaceholders, getContent } from '@/lib/content/store'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Skills from '@/components/sections/Skills'
import Projects from '@/components/sections/Projects'
import Experience from '@/components/sections/Experience'
import Certifications from '@/components/sections/Certifications'
import Reports from '@/components/sections/Reports'
import Contact from '@/components/sections/Contact'
import EditorLoader from '@/components/editor/EditorLoader'
import EditSectionButton from '@/components/editor/EditSectionButton'

// Contenu modifiable depuis l'éditeur, et éditeur présent uniquement pour les IP d'administration.
export const dynamic = 'force-dynamic'

export default async function Home() {
  const canEdit = isAdminIp(getClientIp(await headers()))
  const c = getContent()
  const fill = (t: string) => fillPlaceholders(t, c)
  const about = {
    ...c.about,
    chips: c.about.chips.map(fill),
    stats: c.about.stats.map((s) => ({ ...s, value: fill(s.value) })),
  }

  // Les cartes n'ont pas besoin des textes complets des fiches.
  const cards = c.projects.items.map(
    ({ slug, title, shortDescription, category, year, stack, screenshotPath, cardImagePath, cardImageFit, cardImagePosition }) => ({
      slug, title, shortDescription, category, year, stack, screenshotPath, cardImagePath, cardImageFit, cardImagePosition,
    })
  )

  const editable = (section: SectionKey, node: ReactNode) =>
    canEdit ? (
      <div className="relative">
        {node}
        <EditSectionButton section={section} label={sectionOf(section)?.label ?? ''} />
      </div>
    ) : (
      node
    )

  return (
    <>
      <Header />
      <main>
        {editable('hero', <Hero content={c.hero} socials={c.contact.socials} />)}
        {editable('about', <About content={about} />)}
        {editable('skills', <Skills title={c.skills.title} items={c.skills.items} />)}
        {editable('projects', <Projects title={c.projects.title} intro={c.projects.intro} items={cards} />)}
        {editable('experience', <Experience title={c.experience.title} items={c.experience.items} />)}
        {editable('certifications', <Certifications title={c.certifications.title} items={c.certifications.items} />)}
        {editable('reports', <Reports title={c.reports.title} items={c.reports.items} />)}
        {editable('contact', <Contact content={c.contact} />)}
      </main>
      <Footer />
      {canEdit && <EditorLoader />}
    </>
  )
}
