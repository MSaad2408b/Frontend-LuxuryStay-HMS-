import { useState } from 'react'
import { cn } from '../../utils/cn'
import { initials } from '../../utils/format'

export function Avatar({ name = '', size = 36, src, className, ring = false }) {
  const [failed, setFailed] = useState(false)
  const url = src || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name || 'guest')}`
  const showImage = !failed

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--surface-3)] text-[var(--text-soft)]',
        ring && 'ring-2 ring-[var(--surface)]',
        className
      )}
      style={{ width: size, height: size }}
      title={name}
    >
      {showImage ? (
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="font-display font-semibold" style={{ fontSize: Math.max(size * 0.34, 10) }}>
          {initials(name)}
        </span>
      )}
    </span>
  )
}
