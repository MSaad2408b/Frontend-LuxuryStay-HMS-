import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 ease-swift disabled:pointer-events-none disabled:opacity-50 select-none'

const variants = {
  primary: 'bg-stone-900 text-white hover:bg-stone-800 active:bg-stone-950 shadow-sm',
  accent: 'bg-accent text-ink-950 font-semibold hover:bg-accent-soft active:bg-amber-500',
  secondary:
    'bg-[var(--surface-3)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--muted)]',
  outline:
    'bg-transparent text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-3)]',
  ghost: 'bg-transparent text-[var(--text-soft)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
  'danger-soft':
    'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25 hover:bg-red-500/15',
  link: 'bg-transparent text-[var(--text)] underline underline-offset-4 hover:text-[var(--ring)] px-0',
}

const sizes = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
  icon: 'h-9 w-9 p-0',
  'icon-sm': 'h-8 w-8 p-0',
}

export const buttonStyles = ({ variant = 'primary', size = 'md', className } = {}) =>
  cn(base, variants[variant] || variants.primary, sizes[size] || sizes.md, className)

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className, loading = false, disabled, children, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
})
