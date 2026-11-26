import { cn } from '../../utils/cn'

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn('inline-flex items-center gap-0.5 rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-0.5', className)}
    >
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors',
              active
                ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            )}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="text-2xs text-[var(--muted)] tabular">{tab.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
