import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { getClientIp, isAdminIp } from '@/lib/admin'
import { getContent } from '@/lib/content/store'
import EditorLoader from '@/components/editor/EditorLoader'
import ProjectPageContent from '@/components/sections/ProjectPageContent'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

const findProject = (slug: string) => getContent().projects.items.find((p) => p.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = findProject(slug)
  if (!project) return {}

  return {
    title: project.title,
    description: project.shortDescription,
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: {
      title: `${project.title} — Théo Marescal`,
      description: project.shortDescription,
      url: `/projets/${project.slug}`,
      images: [{ url: project.screenshotPath, alt: project.title }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — Théo Marescal`,
      description: project.shortDescription,
      images: [project.screenshotPath],
    },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = findProject(slug)

  if (!project) notFound()

  const canEdit = isAdminIp(getClientIp(await headers()))
  return (
    <>
      <ProjectPageContent project={project} />
      {canEdit && <EditorLoader initialSection="projects" />}
    </>
  )
}
