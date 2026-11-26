import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

export function LogoMark({ size = 30, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      role="img"
      aria-label="LuxuryStay mark"
    >
      <rect width="32" height="32" rx="9" fill="#F59E0B" />
      <path d="M9 23V9h3.4v11.4h7.2V23H9Z" fill="#0B1220" />
      <path
        d="M19.6 9h3.2v5.6c0 2-.8 3.6-2.2 4.7l-1.9-2.4c.6-.5.9-1.3.9-2.3V9Z"
        fill="#0B1220"
        opacity=".55"
      />
    </svg>
  )
}

export function Logo({ tone = 'dark', compact = false, to = '/', className, showTagline = false }) {
  return (
    <Link
      to={to}
      aria-label="LuxuryStay home"
      className={cn('inline-flex items-center gap-2.5', className)}
    >
      <LogoMark size={compact ? 28 : 30} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[15px] font-semibold tracking-[-0.015em]',
              tone === 'light' ? 'text-[#EDF1F8]' : 'text-stone-900'
            )}
          >
            LuxuryStay
          </span>
          {showTagline ? (
            <span
              className={cn(
                'mt-1 text-[9px] uppercase tracking-[0.24em]',
                tone === 'light' ? 'text-[#8A9AB5]' : 'text-stone-500'
              )}
            >
              Hotel &amp; Residences
            </span>
          ) : (
            <span
              className={cn(
                'mt-0.5 text-[9px] uppercase tracking-[0.2em]',
                tone === 'light' ? 'text-[#6F809C]' : 'text-stone-400'
              )}
            >
              Est. 1998
            </span>
          )}
        </span>
      )}
    </Link>
  )
}
