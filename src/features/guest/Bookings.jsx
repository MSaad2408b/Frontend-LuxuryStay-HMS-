import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowRight, CalendarDays, XCircle } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { bookingsApi } from '../../api/endpoints'
import { BOOKING_STATUS, PAYMENT_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { formatDateRange, money, nightsBetween } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past stays' },
  { id: 'cancelled', label: 'Cancelled' },
]

export default function GuestBookings() {
  useDocumentTitle('My stays')
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('upcoming')

  const { data, isLoading } = useQuery({ queryKey: ['bookings'], queryFn: () => bookingsApi.list() })
  const bookings = data?.bookings || []

  const grouped = useMemo(
    () => ({
      upcoming: bookings.filter((booking) => ['reserved', 'checked_in'].includes(booking.status)),
      past: bookings.filter((booking) => booking.status === 'checked_out'),
      cancelled: bookings.filter((booking) => booking.status === 'cancelled'),
    }),
    [bookings]
  )

  const cancelMutation = useMutation({
    mutationFn: (id) => bookingsApi.cancel(id, 'Cancelled by the guest from the portal'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Booking cancelled — the room is released')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not cancel that booking')),
  })

  const onCancel = async (booking) => {
    const ok = await confirm({
      title: `Cancel ${booking.confirmationCode}?`,
      description: `Room ${booking.room?.roomNumber} will be released and the desk will be told. Free cancellation applies up to 48 hours before arrival.`,
      confirmLabel: 'Cancel booking',
    })
    if (ok) cancelMutation.mutate(booking._id)
  }

  const list = grouped[tab] || []

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">Your reservations</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">My stays</h1>
        <p className="mt-1.5 text-sm text-stone-500">Everything you have booked with us, in one place.</p>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-stone-200">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px border-b-2 px-3 py-2 text-xs transition-colors ${
              tab === item.id
                ? 'border-stone-900 font-medium text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            {item.label}
            <span className="ml-1.5 text-[10px] tabular opacity-60">{grouped[item.id]?.length || 0}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <Card key={index} className="flex gap-4 p-4">
              <Skeleton className="h-24 w-36 rounded-xl" />
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </Card>
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            art="bed"
            title={tab === 'upcoming' ? 'No stay booked yet' : tab === 'past' ? 'No past stays' : 'Nothing cancelled'}
            description={
              tab === 'upcoming'
                ? 'Pick a room and a date — it takes about a minute.'
                : tab === 'past'
                  ? 'Your finished stays will be listed here, with invoices.'
                  : 'Good news: you have not had to cancel anything.'
            }
            action={
              tab === 'upcoming' ? (
                <Link to="/stay/rooms" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800">
                  Find a room <ArrowRight size={13} />
                </Link>
              ) : null
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((booking) => {
            const nights = nightsBetween(booking.checkInDate, booking.checkOutDate)
            const canCancel = booking.status === 'reserved'
            return (
              <Card key={booking._id} className="overflow-hidden transition-shadow hover:shadow-card">
                <div className="grid sm:grid-cols-[180px_1fr]">
                  <img src={roomPhoto(booking.room || {}, Number(booking.room?.roomNumber || 0) % 3)} alt="" className="h-36 w-full object-cover sm:h-full" loading="lazy" />
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge map={BOOKING_STATUS} value={booking.status} />
                          <Badge tone="neutral">{PAYMENT_STATUS[booking.paymentStatus]?.label || booking.paymentStatus}</Badge>
                        </div>
                        <h2 className="mt-2 font-display text-base font-semibold text-stone-900">
                          {ROOM_TYPES[booking.room?.type]?.label} room · {booking.room?.roomNumber}
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                          <CalendarDays size={12} />
                          {formatDateRange(booking.checkInDate, booking.checkOutDate)} · {nights} night{nights === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-base font-semibold text-stone-900 tabular">{money(booking.totalAmount)}</p>
                        <p className="font-mono text-[10px] text-stone-400">{booking.confirmationCode}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Link
                        to={`/stay/bookings/${booking._id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-stone-900 px-3 text-[11px] font-medium text-white hover:bg-stone-800"
                      >
                        View stay <ArrowRight size={12} />
                      </Link>
                      {booking.status === 'checked_out' && (
                        <Link to="/stay/invoices" className="inline-flex h-8 items-center rounded-lg border border-stone-200 px-3 text-[11px] text-stone-700 hover:bg-sand-50">
                          Invoice
                        </Link>
                      )}
                      {canCancel && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 text-[11px] text-red-600 hover:bg-red-50"
                          onClick={() => onCancel(booking)}
                          loading={cancelMutation.isPending}
                        >
                          <XCircle size={12} /> Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <div className="rounded-2xl bg-sand-50 px-5 py-4 text-xs leading-5 text-stone-600">
        Plans change. Cancel free up to 48 hours before check-in — after that the first night is charged.
      </div>
    </div>
  )
}
