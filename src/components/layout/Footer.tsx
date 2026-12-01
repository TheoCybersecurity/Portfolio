import Link from 'next/link'
import { Github, Globe, Terminal } from 'lucide-react'
import { getContent } from '@/lib/content/store'
import { ICONS } from '@/lib/icons'

export default function Footer() {
  const year = new Date().getFullYear()
  const buildDate = process.env.NEXT_PUBLIC_BUILD_DATE

  return (
    <footer className="border-t border-border bg-background-secondary">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-mono text-sm text-text-muted">
            <Terminal size={14} className="text-accent" />
            <span>Théo Marescal · {year}</span>
          </div>
          {buildDate && (
            <p className="font-mono text-xs text-text-muted/40 pl-5">
              Mis à jour le {buildDate}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {getContent().contact.socials.map(({ icon, label, href }) => {
            const Icon = ICONS[icon] ?? Globe
            const external = /^https?:/.test(href)
            return (
              <a
                key={href}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="text-text-muted hover:text-accent transition-colors"
                aria-label={label}
              >
                <Icon size={18} />
              </a>
            )
          })}
        </div>

        <div className="flex flex-col items-center gap-1 md:items-end">
          <p className="font-mono text-xs text-text-muted/50 text-center">
            Built with Next.js · Self-hosted · Raspberry Pi
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/TheoCybersecurity/Portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-text-muted/60 underline decoration-dotted underline-offset-2 hover:text-accent transition-colors"
            >
              <Github size={12} />
              Code source du site
            </a>
            <span className="text-text-muted/30" aria-hidden>·</span>
            <Link
              href="/confidentialite"
              className="font-mono text-xs text-text-muted/60 underline decoration-dotted underline-offset-2 hover:text-accent transition-colors"
            >
              Confidentialité
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
