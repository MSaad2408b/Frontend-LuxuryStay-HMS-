import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  ConciergeBell,
  KeyRound,
  MapPin,
  Receipt,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { bookingsApi } from '../../api/endpoints'
import { BOOKING_STATUS, PAYMENT_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { formatDate, formatDateTime, formatDateRange, money, nightsBetween } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const TIMELINE = [
  { id: 'reserved', label: 'Reserved', hint: 'We are holding the room for you.' },
  { id: 'checked_in', label: 'Checked in', hint: 'Key card issued at the desk.' },
  { id: 'checked_out', label: 'Checked out', hint: 'Invoice issued. Safe travels.' },
]

export default function GuestBookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.get(id),
  })

  const booking = data?.booking
  useDocumentTitle(booking ? `Booking ${booking.confirmationCode}` : 'Your stay')

  const cancelMutation = useMutation({
    mutationFn: () => bookingsApi.cancel(id, 'Cancelled by the guest from the portal'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] })
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Booking cancelled')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not cancel that booking')),
  })

  if (isLoading) return <PageSkeleton />
  if (isError || !booking) {
    return (
      <Card>
        <ErrorState title="We cannot find that booking" description="It may belong to another account, or the link is old." onRetry={() => refetch()} />
      </Card>
    )
  }

  const nights = nightsBetween(booking.checkInDate, booking.checkOutDate)
  const canCancel = booking.status === 'reserved'
  const cancelled = booking.status === 'cancelled'
  const stage = cancelled ? -1 : TIMELINE.findIndex((step) => step.id === booking.status)
  const steps = cancelled
    ? [
        { id: 'reserved', label: 'Reserved', hint: 'We held the room for you.' },
        { id: 'cancelled', label: 'Cancelled', hint: booking.cancellationReason || 'The booking was cancelled.' },
      ]
    : TIMELINE

  const onCancel = async () => {
    const ok = await confirm({
      title: 'Cancel this stay?',
      description: 'The room is released immediately. You can always book again — subject to availability.',
      confirmLabel: 'Cancel stay',
    })
    if (ok) cancelMutation.mutate()
  }

  return (
    <div className="space-y-5">
      <Link to="/stay/bookings" className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900">
        <ArrowLeft size={13} /> My stays
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] text-stone-400">{booking.confirmationCode}</p>
          <h1 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">
            Room {booking.room?.roomNumber} · {ROOM_TYPES[booking.room?.type]?.label}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {formatDateRange(booking.checkInDate, booking.checkOutDate)} · {nights} night{nights === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge map={BOOKING_STATUS} value={booking.status} />
          {canCancel && (
            <Button variant="danger-soft" size="sm" onClick={onCancel} loading={cancelMutation.isPending}>
              <XCircle size={13} /> Cancel stay
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="grid sm:grid-cols-[240px_1fr]">
          <img src={roomPhoto(booking.room || {})} alt="" className="h-44 w-full object-cover sm:h-full" />
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1"><MapPin size={11} /> 14 Harbour Walk</span>
              <span className="inline-flex items-center gap-1"><Users size={11} /> {booking.guestsCount} guest{booking.guestsCount === 1 ? '' : 's'}</span>
              <span className="inline-flex items-center gap-1"><Clock size={11} /> Check-in 3:00 pm</span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-stone-400">Arriving</p>
                <p className="mt-0.5 text-sm text-stone-900">{formatDate(booking.checkInDate)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-stone-400">Leaving</p>
                <p className="mt-0.5 text-sm text-stone-900">{formatDate(booking.checkOutDate)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-stone-400">Total</p>
                <p className="mt-0.5 text-sm text-stone-900 tabular">{money(booking.totalAmount)}</p>
              </div>
            </div>

            {booking.specialRequests && (
              <p className="mt-4 rounded-lg bg-sand-50 px-3 py-2 text-[11px] leading-5 text-stone-600">
                <span className="font-medium text-stone-800">Your note:</span> {booking.specialRequests}
              </p>
            )}

            {booking.keyCard?.number && booking.status === 'checked_in' && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-clay-600 shadow-sm">
                  <KeyRound size={16} />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-stone-400">Key card</p>
                  <p className="font-mono text-sm text-stone-900">{booking.keyCard.number}</p>
                </div>
                <p className="ml-auto text-[10px] text-stone-400">Return at checkout</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="font-display text-sm font-semibold text-stone-900">Your stay, step by step</h2>
          <ol className="mt-4 space-y-4">
            {steps.map((step, index) => {
              const isCancelledStep = step.id === 'cancelled'
              const done = isCancelledStep ? true : cancelled ? index === 0 : stage >= index && stage !== -1
              const current = cancelled ? isCancelledStep : stage === index
              return (
                <li key={step.id} className="flex gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] ${
                      isCancelledStep
                        ? 'bg-red-500 text-white'
                        : done
                          ? 'bg-pine-700 text-white'
                          : 'border border-sand-300 text-sand-300'
                    }`}
                  >
                    {isCancelledStep ? <X size={11} /> : done ? <Check size={11} /> : index + 1}
                  </span>
                  <div className="flex-1 border-b border-stone-100 pb-3 last:border-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={`text-xs font-medium ${done ? 'text-stone-900' : 'text-stone-400'}`}>{step.label}</p>
                      {current && <Badge tone={isCancelledStep ? 'danger' : 'accent'}>{isCancelledStep ? 'Final' : 'Now'}</Badge>}
                    </div>
                    <p className="mt-0.5 text-[11px] text-stone-400">{step.hint}</p>
                    {step.id === 'checked_in' && booking.actualCheckIn && (
                      <p className="mt-0.5 text-[10px] text-stone-400">at {formatDateTime(booking.actualCheckIn)}</p>
                    )}
                    {step.id === 'checked_out' && booking.actualCheckOut && (
                      <p className="mt-0.5 text-[10px] text-stone-400">at {formatDateTime(booking.actualCheckOut)}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>

        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">Payment</h2>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-stone-500">Status</span>
              {booking.status === 'cancelled' ? (
                <Badge tone="neutral">No charge</Badge>
              ) : (
                <StatusBadge map={PAYMENT_STATUS} value={booking.paymentStatus} />
              )}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-stone-500">Room total</span>
              <span className="tabular text-stone-900">{money(booking.totalAmount)}</span>
            </div>
            <p className="mt-2 text-[10px] leading-4 text-stone-400">
              {booking.status === 'cancelled'
                ? 'This stay was cancelled, so nothing is owed. The room is back on sale.'
                : 'Extras and city tax are settled at checkout. Your invoice appears here afterwards.'}
            </p>
            <Link to="/stay/invoices" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-clay-700 hover:underline">
              <Receipt size={12} /> View invoices
            </Link>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">Make it easier</h2>
            <div className="mt-3 space-y-2">
              <Link to="/stay/services" className="flex items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-[11px] text-stone-700 hover:bg-sand-50">
                <span className="inline-flex items-center gap-2"><ConciergeBell size={12} /> Request a service</span>
                <ArrowRight size={12} />
              </Link>
              <Link to="/stay/help" className="flex items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-[11px] text-stone-700 hover:bg-sand-50">
                <span className="inline-flex items-center gap-2"><CalendarDays size={12} /> Change dates or ask a question</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
