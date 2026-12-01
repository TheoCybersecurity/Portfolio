export default function AboutChips({ chips }: { chips: string[] }) {
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      {chips.map((chip) => (
        <span
          key={chip}
          className="px-3 py-1 rounded-full text-sm font-mono bg-surface border border-border text-text-muted hover:border-accent/40 hover:text-accent transition-colors duration-150"
        >
          {chip}
        </span>
      ))}
    </div>
  )
}
