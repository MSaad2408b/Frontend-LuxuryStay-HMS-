import { cn } from '../../utils/cn'

export function Toggle({ checked, onChange, label, description, disabled, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {label && <p className="text-sm font-medium text-[var(--text)]">{label}</p>}
        {description && <p className="mt-0.5 text-xs leading-5 text-[var(--muted)]">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 disabled:opacity-50',
          checked ? 'border-transparent bg-[var(--ring)]' : 'border-[var(--field-border)] bg-[var(--surface-3)]'
        )}
      >
        <span
          className={cn(
            'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          )}
        />
      </button>
    </div>
  )
}
