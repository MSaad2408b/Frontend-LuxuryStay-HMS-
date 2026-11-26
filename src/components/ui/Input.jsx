import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn'

const fieldBase =
  'w-full rounded-md border border-[var(--field-border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors duration-150 hover:border-[var(--muted)] focus:border-[var(--ring)] focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-[color:var(--ring-soft)] disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-red-500/70'

export const Field = ({ label, htmlFor, error, hint, required, children, className }) => (
  <div className={cn('space-y-1.5', className)}>
    {label && (
      <label htmlFor={htmlFor} className="flex items-baseline gap-1 text-xs font-medium text-[var(--text-soft)]">
        {label}
        {required && (
          <span className="text-[var(--ring)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-xs leading-4 text-red-500" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="text-xs leading-4 text-[var(--muted)]">{hint}</p>
    ) : null}
  </div>
)

export const Input = forwardRef(function Input({ className, invalid, icon, ...props }, ref) {
  if (icon) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">{icon}</span>
        <input
          ref={ref}
          aria-invalid={invalid || undefined}
          className={cn(fieldBase, 'h-10 pl-9', className)}
          {...props}
        />
      </div>
    )
  }
  return (
    <input ref={ref} aria-invalid={invalid || undefined} className={cn(fieldBase, 'h-10', className)} {...props} />
  )
})

export const Textarea = forwardRef(function Textarea({ className, invalid, rows = 3, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, 'resize-y py-2.5 leading-5', className)}
      {...props}
    />
  )
})

export const Select = forwardRef(function Select({ className, invalid, children, ...props }, ref) {
  return (
    <div className="relative">
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(fieldBase, 'h-10 appearance-none pr-9', className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
        aria-hidden="true"
      />
    </div>
  )
})

export const Checkbox = forwardRef(function Checkbox({ className, label, description, ...props }, ref) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 text-sm', className)}>
      <input
        ref={ref}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-[var(--field-border)] bg-[var(--field)] text-accent accent-[var(--ring)] focus:ring-[var(--ring)]"
        {...props}
      />
      <span>
        <span className="text-[var(--text)]">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-5 text-[var(--muted)]">{description}</span>}
      </span>
    </label>
  )
})
