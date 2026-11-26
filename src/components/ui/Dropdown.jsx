import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../utils/cn'
import { useThemeClass } from './theme'

const MENU_WIDTH = 196

export function Dropdown({ trigger, items = [], align = 'right', className, panelClassName }) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const theme = useThemeClass()

  const visible = items.filter((item) => !item.hidden)

  useEffect(() => {
    if (!open) return
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const estimated = visible.reduce((height, item) => height + (item.separator ? 9 : 34), 12)
    const spaceBelow = window.innerHeight - rect.bottom
    const flip = spaceBelow < estimated + 12 && rect.top > estimated + 12
    const top = flip ? rect.top - estimated - 6 : rect.bottom + 6
    const left =
      align === 'right'
        ? Math.min(Math.max(rect.right, MENU_WIDTH + 12), window.innerWidth - 12)
        : Math.max(12, Math.min(rect.left, window.innerWidth - MENU_WIDTH - 12))
    setCoords({ top, left })
    // Position is computed once per opening; the menu closes on scroll/resize.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align])

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return
      if (panelRef.current?.contains(event.target)) return
      setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onViewportChange = () => setOpen(false)

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onViewportChange, true)
    window.addEventListener('resize', onViewportChange)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onViewportChange, true)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setOpen((value) => !value)
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn('inline-flex items-center rounded-md', className)}
      >
        {trigger}
      </button>

      {open &&
        createPortal(
          <div
            className={cn(theme, 'fixed z-[85] text-[var(--text)]')}
            style={{
              top: coords.top,
              left: coords.left,
              transform: align === 'right' ? 'translateX(-100%)' : undefined,
            }}
          >
            <div
              ref={panelRef}
              role="menu"
              className={cn(
                'min-w-[184px] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 shadow-pop',
                panelClassName
              )}
              onClick={(event) => event.stopPropagation()}
            >
              {visible.length === 0 && <p className="px-3 py-2 text-xs text-[var(--muted)]">Nothing here yet</p>}
              {visible.map((item, index) =>
                item.separator ? (
                  <div key={`sep-${index}`} className="my-1 border-t border-[var(--border-soft)]" />
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpen(false)
                      item.onClick?.()
                    }}
                    className={cn(
                      'flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors disabled:opacity-40',
                      item.danger
                        ? 'text-red-500 hover:bg-red-500/10'
                        : 'text-[var(--text-soft)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]'
                    )}
                  >
                    {item.icon && <item.icon size={14} className="shrink-0" />}
                    <span className="flex-1">{item.label}</span>
                    {item.hint && <span className="text-2xs text-[var(--muted)]">{item.hint}</span>}
                  </button>
                )
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
