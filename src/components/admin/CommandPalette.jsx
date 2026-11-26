import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CornerDownLeft, Plus, Search } from 'lucide-react'
import { useUiStore } from '../../store/uiStore'
import { useAuth } from '../../hooks/useAuth'
import { navForUser } from '../../layouts/adminNav'
import { cn } from '../../utils/cn'

export function CommandPalette() {
  const open = useUiStore((state) => state.commandOpen)
  const setOpen = useUiStore((state) => state.setCommandOpen)
  const navigate = useNavigate()
  const { user, hasPermission } = useAuth()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  const items = useMemo(() => {
    const navItems = navForUser(user).flatMap((group) =>
      group.items.map((item) => ({
        id: item.to,
        label: item.label,
        group: group.label,
        to: item.to,
        icon: item.icon,
      }))
    )

    const frontDesk = ['admin', 'manager', 'receptionist'].includes(user?.role)

    const actions = [
      frontDesk && {
        id: 'new-booking',
        label: 'Create a booking',
        group: 'Actions',
        to: '/admin/bookings?new=1',
        icon: Plus,
      },
      hasPermission('manage_rooms') && {
        id: 'new-room',
        label: 'Add a room',
        group: 'Actions',
        to: '/admin/rooms?new=1',
        icon: Plus,
      },
      ['admin', 'manager', 'receptionist'].includes(user?.role) && {
        id: 'new-invoice',
        label: 'Raise an invoice',
        group: 'Actions',
        to: '/admin/invoices?new=1',
        icon: Plus,
      },
    ].filter(Boolean)

    return [...actions, ...navItems]
  }, [user, hasPermission])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => `${item.label} ${item.group}`.toLowerCase().includes(q))
  }, [items, query])

  useEffect(() => {
    if (!open) return undefined
    setQuery('')
    setActive(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  const go = (item) => {
    if (!item) return
    setOpen(false)
    navigate(item.to)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((value) => (value + 1) % Math.max(results.length, 1))
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((value) => (value - 1 + results.length) % Math.max(results.length, 1))
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      go(results[active])
    }
    if (event.key === 'Escape') setOpen(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="theme-admin fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-[3px]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative w-full max-w-[560px] overflow-hidden rounded-lg border border-[#22304A] bg-[#0E1626] text-[#E8EDF6] shadow-pop"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="flex items-center gap-2.5 border-b border-[#1E2A41] px-4">
              <Search size={15} className="text-[#7F90AC]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search pages, jump to a task…"
                className="h-12 flex-1 bg-transparent text-sm text-[#E8EDF6] placeholder:text-[#7F90AC] focus:outline-none"
              />
              <kbd className="rounded border border-[#22304A] px-1.5 py-0.5 text-[10px] text-[#7F90AC]">esc</kbd>
            </div>

            <div className="max-h-[52vh] overflow-y-auto py-1.5">
              {results.length === 0 && (
                <p className="px-4 py-8 text-center text-xs text-[#7F90AC]">
                  No page matches “{query}”. Try “bookings” or “rooms”.
                </p>
              )}
              {results.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item)}
                  className={cn(
                    'flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] transition-colors',
                    active === index ? 'bg-[#162034] text-white' : 'text-[#B7C3D6]'
                  )}
                >
                  <item.icon size={14} className="text-[#7F90AC]" />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#5E6E8C]">{item.group}</span>
                  {active === index && <ArrowRight size={13} className="text-accent" />}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-[#1E2A41] px-4 py-2 text-[10px] text-[#7F90AC]">
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft size={11} /> to open
              </span>
              <span>↑ ↓ to move</span>
              <span className="ml-auto">LuxuryStay console</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
