import { EmptyBed, EmptyBell, EmptyCalendar, EmptyChat, NoResults } from './Illustrations'
import { cn } from '../../utils/cn'

const ART = {
  calendar: EmptyCalendar,
  bed: EmptyBed,
  search: NoResults,
  chat: EmptyChat,
  bell: EmptyBell,
}

export function EmptyState({ art = 'calendar', title, description, action, className, compact = false }) {
  const Illustration = ART[art] || EmptyCalendar
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-10' : 'py-14', className)}>
      <Illustration className={cn('mb-4', compact ? 'h-24 w-32' : 'h-32 w-44')} />
      <h3 className="font-display text-sm font-semibold text-[var(--text)]">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-xs leading-5 text-[var(--muted)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
