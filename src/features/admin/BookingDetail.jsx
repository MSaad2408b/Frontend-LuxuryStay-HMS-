import { useNavigate, useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Receipt,
  XCircle,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Card, CardHeader } from '../../components/ui/Card'
import { Avatar } from '../../components/ui/Avatar'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi } from '../../api/endpoints'
import { BOOKING_STATUS, PAYMENT_STATUS, ROOM_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { formatDate, formatDateTime, formatDateRange, money, nightsBetween } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

export default function AdminBookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasRole } = useAuth()
  const canOperate = hasRole('admin', 'manager', 'receptionist')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.get(id),
  })

  const booking = data?.booking
  useDocumentTitle(booking ? `Booking ${booking.confirmationCode}` : 'Booking')

  const actionMutation = useMutation({
    mutationFn: ({ action }) => (action === 'check-in' ? bookingsApi.checkIn(id) : bookingsApi.checkOut(id)),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] })
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      toast.success(variables.action === 'check-in' ? 'Checked in — key card issued' : 'Checked out — invoice drafted')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'That action did not go through')),
  })

  const cancelMutation = useMutation({
    mutationFn: (reason) => bookingsApi.cancel(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] })
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Booking cancelled')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not cancel the booking')),
  })

  if (isLoading) return <PageSkeleton />
  if (isError || !booking) {
    return (
      <Card>
        <ErrorState title="Booking not found" description="It may have been removed, or the link is stale." onRetry={() => refetch()} />
      </Card>
    )
  }

  const nights = nightsBetween(booking.checkInDate, booking.checkOutDate)
  const canCheckIn = canOperate && booking.status === 'reserved'
  const canCheckOut = canOperate && booking.status === 'checked_in'
  const canCancel = canOperate && ['reserved', 'checked_in'].includes(booking.status)

  const onCheckIn = async () => {
    const ok = await confirm({
      title: `Check in ${booking.guest?.name}?`,
      description: 'A key card is issued and the room is marked occupied.',
      confirmLabel: 'Check in',
      tone: 'accent',
    })
    if (ok) actionMutation.mutate({ action: 'check-in' })
  }

  const onCheckOut = async () => {
    const ok = await confirm({
      title: `Check out ${booking.guest?.name}?`,
      description: 'The room goes to cleaning and the invoice is generated from the booking total.',
      confirmLabel: 'Check out',
      tone: 'accent',
    })
    if (ok) actionMutation.mutate({ action: 'check-out' })
  }

  const onCancel = async () => {
    const ok = await confirm({
      title: 'Cancel this booking?',
      description: 'The room returns to inventory and the guest is notified. This cannot be undone.',
      confirmLabel: 'Cancel booking',
    })
    if (ok) cancelMutation.mutate('Cancelled by staff from the console')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        backTo="/admin/bookings"
        backLabel="All bookings"
        eyebrow={`Booking ${booking.confirmationCode}`}
        title={booking.guest?.name || 'Guest stay'}
        description={`${formatDateRange(booking.checkInDate, booking.checkOutDate)} · Room ${booking.room?.roomNumber || '—'} · ${nights} nights`}
        actions={
          <>
            <StatusBadge map={BOOKING_STATUS} value={booking.status} />
            {booking.invoice && (
              <Link to={`/admin/invoices/${booking.invoice}`}>
                <Button variant="secondary" size="sm">
                  <Receipt size={13} /> Invoice
                </Button>
              </Link>
            )}
            {canCheckIn && (
              <Button variant="accent" size="sm" onClick={onCheckIn} loading={actionMutation.isPending}>
                <LogIn size={14} /> Check in
              </Button>
            )}
            {canCheckOut && (
              <Button variant="accent" size="sm" onClick={onCheckOut} loading={actionMutation.isPending}>
                <LogOut size={14} /> Check out
              </Button>
            )}
            {canCancel && (
              <Button variant="danger-soft" size="sm" onClick={onCancel} loading={cancelMutation.isPending}>
                <XCircle size={14} /> Cancel
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="The stay" subtitle={`Created ${formatDateTime(booking.createdAt)}`} />
            <div className="grid gap-5 p-5 sm:grid-cols-[180px_1fr]">
              <img
                src={roomPhoto(booking.room || {}, 0)}
                alt=""
                className="h-32 w-full rounded-lg object-cover sm:h-full"
                loading="lazy"
              />
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Check-in</p>
                    <p className="mt-1 text-sm text-[var(--text)]">{formatDate(booking.checkInDate)}</p>
                    <p className="text-[10px] text-[var(--muted)]">from 3:00 pm</p>
                  </div>
                  <div>
                    <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Check-out</p>
                    <p className="mt-1 text-sm text-[var(--text)]">{formatDate(booking.checkOutDate)}</p>
                    <p className="text-[10px] text-[var(--muted)]">by 12:00 pm</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">
                    {ROOM_TYPES[booking.room?.type]?.label || booking.room?.type} · Room {booking.room?.roomNumber}
                  </Badge>
                  <Badge tone={ROOM_STATUS[booking.room?.status]?.tone || 'neutral'} dot>
                    {ROOM_STATUS[booking.room?.status]?.label || booking.room?.status}
                  </Badge>
                  <Badge tone="neutral">
                    {booking.guestsCount} guest{booking.guestsCount === 1 ? '' : 's'}
                  </Badge>
                  <Badge tone="neutral">{nights} nights</Badge>
                </div>

                <div>
                  <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Special requests</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                    {booking.specialRequests || 'None noted.'}
                  </p>
                </div>

                {booking.cancellationReason && (
                  <div className="rounded-md bg-red-500/10 px-3 py-2">
                    <p className="text-2xs uppercase tracking-[0.1em] text-red-400">Cancellation reason</p>
                    <p className="mt-0.5 text-xs text-red-300">{booking.cancellationReason}</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Timeline" subtitle="Newest first — who changed what, and when." />
            <ol className="relative px-5 pb-5 pt-4">
              {(booking.statusHistory || []).slice().reverse().map((entry, index, list) => (
                <li key={`${entry.status}-${entry.changedAt}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
                  {index !== list.length - 1 && (
                    <span className="absolute left-[5px] top-3 h-full w-px bg-[var(--border)]" aria-hidden="true" />
                  )}
                  <span
                    className="relative mt-1 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[var(--surface)]"
                    style={{
                      backgroundColor:
                        entry.status === 'cancelled'
                          ? '#F43F5E'
                          : entry.status === 'checked_out'
                            ? '#64748B'
                            : entry.status === 'checked_in'
                              ? '#10B981'
                              : '#F59E0B',
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs font-medium text-[var(--text)]">
                        {BOOKING_STATUS[entry.status]?.label || entry.status}
                      </p>
                      <p className="text-[10px] text-[var(--muted)]">{formatDateTime(entry.changedAt)}</p>
                    </div>
                    {entry.note && <p className="mt-0.5 text-[11px] leading-5 text-[var(--muted)]">{entry.note}</p>}
                    {entry.changedBy?.name && (
                      <p className="text-[10px] text-[var(--muted)] opacity-80">by {entry.changedBy.name}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Guest" />
            <div className="p-5 pt-3">
              <div className="flex items-center gap-3">
                <Avatar name={booking.guest?.name} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text)]">{booking.guest?.name}</p>
                  <p className="truncate text-[11px] text-[var(--muted)]">{booking.guest?.email}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <p className="flex items-center gap-2 text-[var(--text-soft)]">
                  <Phone size={12} className="text-[var(--muted)]" /> {booking.guest?.contact || 'No phone on file'}
                </p>
                <p className="flex items-center gap-2 text-[var(--text-soft)]">
                  <Mail size={12} className="text-[var(--muted)]" /> {booking.guest?.email}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Payment" action={<StatusBadge map={PAYMENT_STATUS} value={booking.paymentStatus} />} />
            <div className="p-5 pt-3">
              <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Booking total</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[var(--text)] tabular">{money(booking.totalAmount)}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">
                {money(Number(booking.totalAmount) / Math.max(nights, 1))} × {nights} nights
              </p>

              {booking.invoice ? (
                <Link
                  to={`/admin/invoices/${booking.invoice}`}
                  className="mt-4 flex items-center justify-between rounded-md border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-soft)] transition-colors hover:border-[var(--muted)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Receipt size={13} /> View invoice
                  </span>
                  <ArrowUpRight size={12} />
                </Link>
              ) : (
                <p className="mt-4 rounded-md bg-[var(--surface-2)] px-3 py-2 text-[11px] leading-5 text-[var(--muted)]">
                  An invoice is generated automatically at check-out, or raised manually from the invoices screen.
                </p>
              )}

            </div>
          </Card>

          {booking.keyCard?.number && (
            <Card className="p-5">
              <div className="flex items-center gap-2 text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">
                <KeyRound size={12} /> Key card
              </div>
              <p className="mt-2 font-mono text-lg text-[var(--text)]">{booking.keyCard.number}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">
                Issued {formatDateTime(booking.keyCard.issuedAt)}
                {booking.keyCard.returnedAt ? ` · returned ${formatDateTime(booking.keyCard.returnedAt)}` : ''}
              </p>
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center gap-2 text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">
              <CalendarDays size={12} /> At a glance
            </div>
            <dl className="mt-3 space-y-2 text-[11px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Confirmation</dt>
                <dd className="font-mono text-[var(--text-soft)]">{booking.confirmationCode}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Actual check-in</dt>
                <dd className="text-[var(--text-soft)]">{booking.actualCheckIn ? formatDateTime(booking.actualCheckIn) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Actual check-out</dt>
                <dd className="text-[var(--text-soft)]">{booking.actualCheckOut ? formatDateTime(booking.actualCheckOut) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Invoice</dt>
                <dd className="text-[var(--text-soft)]">{booking.invoice ? 'Raised' : 'Not yet'}</dd>
              </div>
            </dl>
          </Card>

          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <p className="flex items-center gap-2 text-[11px] text-[var(--muted)]">
              <CreditCard size={13} /> Payment is recorded on the invoice, not here.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
