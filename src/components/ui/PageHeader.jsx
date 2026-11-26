import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '../../utils/cn'

export function PageHeader({ eyebrow, title, description, actions, backTo, backLabel = 'Back', className }) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {backTo && (
          <Link
            to={backTo}
            className="mb-2 inline-flex items-center gap-1.5 text-2xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            <ArrowLeft size={12} />
            {backLabel}
          </Link>
        )}
        {eyebrow && (
          <p className="mb-1 text-2xs font-medium uppercase tracking-[0.12em] text-[var(--muted)]">{eyebrow}</p>
        )}
        <h1 className="font-display text-xl font-semibold leading-tight tracking-[-0.01em] text-[var(--text)] sm:text-[22px]">
          {title}
        </h1>
        {description && <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--muted)]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
