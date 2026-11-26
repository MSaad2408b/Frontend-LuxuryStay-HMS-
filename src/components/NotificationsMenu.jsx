import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, CheckCheck, ConciergeBell, Info, Sparkles, Wrench } from 'lucide-react'
import { toast } from 'sonner'
import { notificationsApi } from '../api/endpoints'
import { relativeTime } from '../utils/format'
import { cn } from '../utils/cn'

const TYPE_ICON = {
  booking: CalendarDays,
  housekeeping: Sparkles,
  maintenance: Wrench,
  service: ConciergeBell,
  system: Info,
  general: Info,
}

export function NotificationsMenu({ viewAllPath }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.list,
    refetchInterval: 60000,
  })

  const items = data?.notifications || []
  const unread = items.filter((item) => !item.isRead).length

  const markAll = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toast.success('All caught up')
    },
    onError: () => toast.error('Could not mark notifications as read'),
  })

  const markOne = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-soft)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--text)]"
      >
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-[var(--bg)]" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[320px] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-pop">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-3.5 py-2.5">
            <p className="text-xs font-semibold text-[var(--text)]">
              Notifications {unread > 0 && <span className="ml-1 text-2xs font-normal text-[var(--muted)]">{unread} new</span>}
            </p>
            <button
              type="button"
              onClick={() => markAll.mutate()}
              disabled={unread === 0 || markAll.isPending}
              className="inline-flex items-center gap-1 text-2xs text-[var(--muted)] transition-colors hover:text-[var(--text)] disabled:opacity-40"
            >
              <CheckCheck size={12} />
              Mark all read
            </button>
          </div>

          <div className="max-h-[340px] overflow-y-auto">
            {items.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-[var(--muted)]">
                Nothing yet. Booking updates and requests will land here.
              </p>
            )}
            {items.slice(0, 6).map((item) => {
              const Icon = TYPE_ICON[item.type] || Info
              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    if (!item.isRead) markOne.mutate(item._id)
                    setOpen(false)
                    navigate(viewAllPath)
                  }}
                  className={cn(
                    'flex w-full items-start gap-2.5 border-b border-[var(--border-soft)] px-3.5 py-2.5 text-left transition-colors last:border-0 hover:bg-[var(--surface-2)]',
                    !item.isRead && 'bg-[var(--surface-2)]'
                  )}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-3)] text-[var(--muted)]">
                    <Icon size={12} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text)]">{item.title}</span>
                      {!item.isRead && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                    </span>
                    <span className="mt-0.5 block truncate text-2xs text-[var(--muted)]">{item.message}</span>
                    <span className="mt-0.5 block text-2xs text-[var(--muted)] opacity-70">{relativeTime(item.createdAt)}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <Link
            to={viewAllPath}
            onClick={() => setOpen(false)}
            className="block border-t border-[var(--border-soft)] px-3.5 py-2.5 text-center text-2xs font-medium text-[var(--text-soft)] transition-colors hover:text-[var(--text)]"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
