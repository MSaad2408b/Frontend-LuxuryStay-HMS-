import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { LogIn, LogOut, MoreHorizontal, Plus, XCircle } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { StatusBadge, Badge } from '../../components/ui/Badge'
import { DataTable } from '../../components/ui/DataTable'
import { Dropdown } from '../../components/ui/Dropdown'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi, roomsApi, usersApi } from '../../api/endpoints'
import { BOOKING_STATUS, PAYMENT_STATUS, ROOM_TYPES } from '../../utils/constants'
import { bookingSchema } from '../../utils/validation'
import { getErrorMessage } from '../../utils/cn'
import { addDays, formatDate, formatDateRange, money, nightsBetween, toDateInput } from '../../utils/format'

function CreateBookingModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      guest: '',
      room: '',
      checkInDate: toDateInput(addDays(new Date(), 1)),
      checkOutDate: toDateInput(addDays(new Date(), 3)),
      guestsCount: 2,
      specialRequests: '',
    },
  })

  const checkIn = useWatch({ control, name: 'checkInDate' })
  const checkOut = useWatch({ control, name: 'checkOutDate' })
  const guestsCount = useWatch({ control, name: 'guestsCount' })

  const validRange = Boolean(checkIn && checkOut && new Date(checkOut) > new Date(checkIn))

  const guestsQuery = useQuery({
    queryKey: ['guests-directory'],
    queryFn: () => usersApi.guests(),
    enabled: open,
  })

  const availability = useQuery({
    queryKey: ['availability', checkIn, checkOut, guestsCount],
    queryFn: () => roomsApi.availability({ checkInDate: checkIn, checkOutDate: checkOut, guests: guestsCount }),
    enabled: open && validRange,
  })

  const rooms = availability.data?.rooms || []
  const nights = validRange ? nightsBetween(checkIn, checkOut) : 0

  useEffect(() => {
    if (!open) {
      reset()
      setServerError('')
    }
  }, [open, reset])

  const mutation = useMutation({
    mutationFn: bookingsApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room-stats'] })
      toast.success(`Booking ${data.booking.confirmationCode} created`)
      onClose()
      navigate(`/admin/bookings/${data.booking._id}`)
    },
    onError: (error) => setServerError(getErrorMessage(error, 'Could not create that booking.')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="New booking"
      description="Availability is checked against real reservations before the room can be booked."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="booking-form" variant="accent" loading={mutation.isPending}>
            Create booking
          </Button>
        </>
      }
    >
      <form
        id="booking-form"
        className="space-y-4"
        onSubmit={handleSubmit((values) => {
          setServerError('')
          mutation.mutate({
            guest: values.guest,
            room: values.room,
            checkInDate: new Date(values.checkInDate).toISOString(),
            checkOutDate: new Date(values.checkOutDate).toISOString(),
            guestsCount: Number(values.guestsCount),
            specialRequests: values.specialRequests || '',
          })
        })}
        noValidate
      >
        {serverError && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{serverError}</p>}

        <Field label="Guest" htmlFor="booking-guest" error={errors.guest?.message} required>
          <Select id="booking-guest" {...register('guest')}>
            <option value="">Choose a guest…</option>
            {(guestsQuery.data?.guests || []).map((guest) => (
              <option key={guest._id} value={guest._id}>
                {guest.name} · {guest.email}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Check-in" htmlFor="checkInDate" error={errors.checkInDate?.message} required>
            <Input id="checkInDate" type="date" min={toDateInput(new Date())} {...register('checkInDate')} />
          </Field>
          <Field label="Check-out" htmlFor="checkOutDate" error={errors.checkOutDate?.message} required>
            <Input id="checkOutDate" type="date" min={checkIn || toDateInput(new Date())} {...register('checkOutDate')} />
          </Field>
          <Field label="Guests" htmlFor="guestsCount" error={errors.guestsCount?.message} required>
            <Input id="guestsCount" type="number" min={1} max={8} {...register('guestsCount')} />
          </Field>
        </div>

        <Field
          label="Room"
          htmlFor="booking-room"
          error={errors.room?.message}
          hint={
            !validRange
              ? 'Pick a valid date range to see available rooms.'
              : availability.isFetching
                ? 'Checking availability…'
                : rooms.length === 0
                  ? 'No rooms fit those dates and that party size.'
                  : `${rooms.length} rooms available for ${nights} night${nights === 1 ? '' : 's'}`
          }
          required
        >
          <Select id="booking-room" {...register('room')} disabled={!validRange || rooms.length === 0}>
            <option value="">{validRange ? 'Choose a room…' : 'Dates needed first'}</option>
            {rooms.map((room) => (
              <option key={room._id} value={room._id}>
                {room.roomNumber} · {ROOM_TYPES[room.type]?.label || room.type} · {money(room.pricePerNight)}/night
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Special requests" htmlFor="specialRequests" error={errors.specialRequests?.message} hint="Late arrival, cot, quiet floor — anything the desk should know.">
          <Textarea id="specialRequests" rows={2} placeholder="Optional" {...register('specialRequests')} />
        </Field>
      </form>
    </Modal>
  )
}

function CancelBookingModal({ booking, onClose }) {
  const queryClient = useQueryClient()
  const [reason, setReason] = useState('')

  const mutation = useMutation({
    mutationFn: () => bookingsApi.cancel(booking._id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['booking', booking._id] })
      toast.success('Booking cancelled')
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not cancel the booking')),
  })

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      size="sm"
      title={`Cancel ${booking?.confirmationCode}?`}
      description="The room goes back to inventory and the guest receives a cancellation notice."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Keep booking</Button>
          <Button variant="danger" onClick={() => mutation.mutate()} loading={mutation.isPending}>
            Cancel booking
          </Button>
        </>
      }
    >
      <Field label="Reason" htmlFor="cancel-reason" hint="Stored on the booking and shown in the audit trail.">
        <Textarea
          id="cancel-reason"
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Guest changed plans…"
        />
      </Field>
    </Modal>
  )
}

export default function AdminBookings() {
  useDocumentTitle('Bookings')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasRole } = useAuth()
  const canOperate = hasRole('admin', 'manager', 'receptionist')
  const [params, setParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState('all')
  const [creating, setCreating] = useState(params.get('new') === '1')
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    if (params.get('new') === '1') {
      setCreating(true)
      params.delete('new')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', statusFilter],
    queryFn: () => bookingsApi.list(statusFilter === 'all' ? {} : { status: statusFilter }),
  })

  const bookings = data?.bookings || []

  const counts = useMemo(
    () =>
      bookings.reduce(
        (acc, booking) => ({ ...acc, [booking.status]: (acc[booking.status] || 0) + 1 }),
        {}
      ),
    [bookings]
  )

  const actionMutation = useMutation({
    mutationFn: ({ id, action }) => (action === 'check-in' ? bookingsApi.checkIn(id) : bookingsApi.checkOut(id)),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      toast.success(variables.action === 'check-in' ? 'Guest checked in — key card issued' : 'Guest checked out — invoice drafted')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'That action did not go through')),
  })

  const onCheckIn = async (booking) => {
    const ok = await confirm({
      title: `Check in ${booking.guest?.name}?`,
      description: `Room ${booking.room?.roomNumber} becomes occupied and a key card number is issued to the guest.`,
      confirmLabel: 'Check in',
      tone: 'accent',
    })
    if (ok) actionMutation.mutate({ id: booking._id, action: 'check-in' })
  }

  const onCheckOut = async (booking) => {
    const ok = await confirm({
      title: `Check out ${booking.guest?.name}?`,
      description:
        'The room moves to cleaning, a housekeeping task is created and an invoice is generated automatically.',
      confirmLabel: 'Check out',
      tone: 'accent',
    })
    if (ok) actionMutation.mutate({ id: booking._id, action: 'check-out' })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Bookings"
        description="Every reservation, from the first enquiry to the key card coming back."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} />
            New booking
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All', count: bookings.length },
          ...Object.entries(BOOKING_STATUS).map(([id, meta]) => ({
            id,
            label: meta.label,
            count: counts[id] || 0,
          })),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs transition-colors ${
              statusFilter === tab.id
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {tab.label}
            <span className="tabular text-[10px] opacity-70">{tab.count}</span>
          </button>
        ))}
      </div>

      <DataTable
        rows={bookings}
        loading={isLoading}
        searchKeys={['confirmationCode']}
        searchPlaceholder="Search confirmation code…"
        onRowClick={(row) => navigate(`/admin/bookings/${row._id}`)}
        empty={
          <div className="px-6 py-12 text-center">
            <p className="font-display text-sm font-semibold text-[var(--text)]">No bookings in this view</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {statusFilter === 'all'
                ? 'Create the first reservation and it will appear here with its room and dates.'
                : 'Nothing is in that state right now. Try “All”.'}
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setCreating(true)}>
              <Plus size={13} /> New booking
            </Button>
          </div>
        }
        columns={[
          {
            key: 'confirmationCode',
            header: 'Code',
            sortable: true,
            render: (row) => (
              <div>
                <p className="whitespace-nowrap font-mono text-[11px] font-medium text-[var(--text)]">{row.confirmationCode}</p>
                <p className="text-[10px] text-[var(--muted)]">{formatDate(row.createdAt)}</p>
              </div>
            ),
          },
          {
            key: 'guest',
            header: 'Guest',
            sortable: true,
            sortValue: (row) => row.guest?.name,
            render: (row) => (
              <div className="min-w-0">
                <p className="truncate text-[12px] text-[var(--text)]">{row.guest?.name || '—'}</p>
                <p className="truncate text-[10px] text-[var(--muted)]">{row.guest?.email}</p>
              </div>
            ),
          },
          {
            key: 'room',
            header: 'Room',
            sortable: true,
            sortValue: (row) => row.room?.roomNumber,
            render: (row) => (
              <div>
                <p className="font-mono text-[12px] text-[var(--text)]">{row.room?.roomNumber || '—'}</p>
                <p className="text-[10px] text-[var(--muted)]">{ROOM_TYPES[row.room?.type]?.label || row.room?.type}</p>
              </div>
            ),
          },
          {
            key: 'checkInDate',
            header: 'Stay',
            sortable: true,
            headerClassName: 'hidden xl:table-cell',
            cellClassName: 'hidden xl:table-cell',
            render: (row) => (
              <div>
                <p className="whitespace-nowrap text-[11px] text-[var(--text-soft)]">{formatDateRange(row.checkInDate, row.checkOutDate)}</p>
                <p className="text-[10px] text-[var(--muted)]">
                  {nightsBetween(row.checkInDate, row.checkOutDate)} nights · {row.guestsCount} guest{row.guestsCount === 1 ? '' : 's'}
                </p>
              </div>
            ),
          },
          {
            key: 'totalAmount',
            header: 'Total',
            sortable: true,
            align: 'right',
            headerClassName: 'hidden xl:table-cell',
            cellClassName: 'hidden xl:table-cell',
            render: (row) => <span className="tabular text-[12px] text-[var(--text)]">{money(row.totalAmount)}</span>,
          },
          {
            key: 'paymentStatus',
            header: 'Payment',
            headerClassName: 'hidden xl:table-cell',
            cellClassName: 'hidden xl:table-cell',
            render: (row) => <StatusBadge map={PAYMENT_STATUS} value={row.paymentStatus} />,
          },
          {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (row) => <StatusBadge map={BOOKING_STATUS} value={row.status} />,
          },
          {
            key: 'actions',
            header: '',
            align: 'right',
            sticky: true,
            render: (row) => (
              <Dropdown
                trigger={
                  <span className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]">
                    <MoreHorizontal size={15} />
                  </span>
                }
                items={[
                  { label: 'Open booking', onClick: () => navigate(`/admin/bookings/${row._id}`) },
                  canOperate && row.status === 'reserved' && {
                    label: 'Check in',
                    icon: LogIn,
                    onClick: () => onCheckIn(row),
                  },
                  canOperate && row.status === 'checked_in' && {
                    label: 'Check out',
                    icon: LogOut,
                    onClick: () => onCheckOut(row),
                  },
                  canOperate && ['reserved', 'checked_in'].includes(row.status) && { separator: true },
                  canOperate && ['reserved', 'checked_in'].includes(row.status) && {
                    label: 'Cancel booking',
                    icon: XCircle,
                    danger: true,
                    onClick: () => setCancelling(row),
                  },
                ].filter(Boolean)}
              />
            ),
          },
        ]}
      />

      <div className="flex items-center gap-2 text-2xs text-[var(--muted)]">
        <Badge tone="info">Tip</Badge>
        Click any row to open the full stay — key card, timeline and invoice.
      </div>

      <CreateBookingModal open={creating} onClose={() => setCreating(false)} />
      {cancelling && <CancelBookingModal booking={cancelling} onClose={() => setCancelling(null)} />}
    </div>
  )
}
