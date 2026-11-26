import { cn } from '../../utils/cn'

const TONES = ['neutral', 'info', 'success', 'warning', 'danger', 'accent']

export function Badge({ tone = 'neutral', children, dot = false, className }) {
  const safeTone = TONES.includes(tone) ? tone : 'neutral'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-[3px] text-2xs font-medium leading-4',
        className
      )}
      style={{
        backgroundColor: `var(--tone-${safeTone}-bg)`,
        color: `var(--tone-${safeTone}-fg)`,
      }}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: 'currentColor' }}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}

export function StatusBadge({ map = {}, value }) {
  const meta = map[value] || { label: value || '—', tone: 'neutral' }
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  )
}
