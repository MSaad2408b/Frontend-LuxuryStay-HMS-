import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ConciergeBell,
  Info,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Tabs } from '../../components/ui/Tabs'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { notificationsApi } from '../../api/endpoints'
import { relativeTime } from '../../utils/format'
import { cn } from '../../utils/cn'
import { getErrorMessage } from '../../utils/cn'

const TYPE_ICON = {
  booking: CalendarDays,
  housekeeping: Sparkles,
  maintenance: Wrench,
  service: ConciergeBell,
  system: Info,
  general: Info,
}

export default function NotificationsPage() {
  useDocumentTitle('Notifications')
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('all')

  const { data, isLoading } = useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list })
  const items = data?.notifications || []
  const unread = items.filter((item) => !item.isRead)

  const visible = useMemo(() => (tab === 'unread' ? unread : items), [tab, items, unread])

  const markAll = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toast.success('All caught up')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not mark them read')),
  })

  const markOne = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update that notification')),
  })

  const remove = useMutation({
    mutationFn: notificationsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toast.success('Notification removed')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not remove it')),
  })

  const onDelete = async (item) => {
    const ok = await confirm({
      title: 'Remove this notification?',
      description: 'It disappears from your list only. The underlying record is untouched.',
      confirmLabel: 'Remove',
    })
    if (ok) remove.mutate(item._id)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Booking updates, requests and system notices — newest first."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => markAll.mutate()}
            disabled={unread.length === 0}
            loading={markAll.isPending}
          >
            <CheckCheck size={13} /> Mark all read
          </Button>
        }
      />

      <div className="flex items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'all', label: 'All', count: items.length },
            { id: 'unread', label: 'Unread', count: unread.length },
          ]}
        />
        {unread.length > 0 && (
          <span className="text-[11px] text-[var(--muted)]">
            {unread.length} unread
          </span>
        )}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            art="bell"
            title={tab === 'unread' ? 'No unread notifications' : 'Nothing here yet'}
            description={
              tab === 'unread'
                ? 'You are all caught up. New booking updates will land here.'
                : 'When something happens on your account, it shows up here.'
            }
          />
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {visible.map((item) => {
              const Icon = TYPE_ICON[item.type] || Bell
              return (
                <div
                  key={item._id}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3.5 transition-colors sm:px-5',
                    !item.isRead && 'bg-[var(--surface-2)]'
                  )}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-3)] text-[var(--muted)]">
                    <Icon size={14} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="text-[13px] font-medium text-[var(--text)]">{item.title}</p>
                      {!item.isRead && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Unread" />}
                      <span className="text-[10px] text-[var(--muted)]">{relativeTime(item.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">{item.message}</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">{item.type}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => markOne.mutate(item._id)}
                        className="rounded-md px-2 py-1 text-[10px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--text)]"
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      aria-label="Remove notification"
                      className="rounded-md p-1.5 text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
