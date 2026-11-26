import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from './Button'
import { cn } from '../../utils/cn'

export function ErrorState({ title = 'That did not load', description, onRetry, className, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-10' : 'py-16', className)}>
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-500">
        <AlertTriangle size={18} />
      </span>
      <p className="font-display text-sm font-semibold text-[var(--text)]">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--muted)]">
        {description || 'The API did not answer. Check that the backend is running on the configured port, then try again.'}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw size={13} />
          Try again
        </Button>
      )}
    </div>
  )
}
