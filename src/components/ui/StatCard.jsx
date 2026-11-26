import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/cn'

function Sparkline({ values = [], stroke = '#F59E0B' }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100
      const y = 26 - ((value - min) / span) * 22
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
  const last = points.split(' ').pop().split(',')

  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-full" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.85"
      />
      <circle cx={last[0]} cy={last[1]} r="2.4" fill={stroke} />
    </svg>
  )
}

export function StatCard({ label, value, unit, delta, deltaLabel = 'vs last month', trend, icon: Icon, hint, className, accent = '#F59E0B' }) {
  const positive = typeof delta === 'number' && delta >= 0
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border)]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">{label}</p>
          <p className="mt-2 flex items-baseline gap-1 font-display text-[26px] font-semibold leading-none text-[var(--text)] tabular">
            {value}
            {unit && <span className="text-sm font-medium text-[var(--muted)]">{unit}</span>}
          </p>
        </div>
        {Icon && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]">
            <Icon size={15} />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          {typeof delta === 'number' && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-2xs font-medium tabular',
                positive ? 'text-emerald-500' : 'text-red-400'
              )}
            >
              {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {Math.abs(delta)}%
            </span>
          )}
          {(deltaLabel || hint) && (
            <p className="mt-0.5 truncate text-2xs text-[var(--muted)]">{hint || deltaLabel}</p>
          )}
        </div>
        {trend?.length > 1 && (
          <div className="w-24 shrink-0 opacity-80 transition-opacity group-hover:opacity-100">
            <Sparkline values={trend} stroke={accent} />
          </div>
        )}
      </div>
    </div>
  )
}
