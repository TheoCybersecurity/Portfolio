import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible'
import TimelineItem from '@/components/ui/TimelineItem'
import type { Experience as ExperienceItem } from '@/data/types'

export default function Experience({ title, items }: { title: string; items: ExperienceItem[] }) {
  return (
    <section id="experiences" className="py-24 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <FadeInWhenVisible>
          <div className="flex items-center gap-3 mb-12">
            <span className="font-mono text-accent text-sm">04.</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-text-primary">
              {title}
            </h2>
            <div className="flex-1 h-px bg-border ml-4 hidden md:block" />
          </div>
        </FadeInWhenVisible>

        <div className="max-w-2xl">
          {items.map((exp, index) => (
            <TimelineItem
              key={exp.id}
              experience={exp}
              isLast={index === items.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
