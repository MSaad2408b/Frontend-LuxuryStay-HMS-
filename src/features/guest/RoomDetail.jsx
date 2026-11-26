import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  AlertCircle,
  ArrowLeft,
  Bath,
  BedDouble,
  Check,
  Coffee,
  Lock,
  ShieldCheck,
  Users,
  Wifi,
} from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Field, Input, Select } from '../../components/ui/Input'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi, roomsApi } from '../../api/endpoints'
import { ROOM_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { addDays, formatDate, money, nightsBetween, toDateInput } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const AMENITY_ICON = (amenity = '') => {
  const value = amenity.toLowerCase()
  if (value.includes('wifi') || value.includes('wi-fi')) return Wifi
  if (value.includes('bed')) return BedDouble
  if (value.includes('tub') || value.includes('shower')) return Bath
  if (value.includes('coffee') || value.includes('nespresso')) return Coffee
  return Check
}

export default function GuestRoomDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [checkIn, setCheckIn] = useState(toDateInput(addDays(new Date(), 1)))
  const [checkOut, setCheckOut] = useState(toDateInput(addDays(new Date(), 3)))
  const [guests, setGuests] = useState(2)
  const [bookingError, setBookingError] = useState('')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['room', id],
    queryFn: () => roomsApi.get(id),
  })

  const room = data?.room
  useDocumentTitle(room ? `${ROOM_TYPES[room.type]?.label} room ${room.roomNumber}` : 'Room')

  const meta = room ? ROOM_TYPES[room.type] : null
  const photos = meta?.photos || []
  const nights = nightsBetween(checkIn, checkOut)
  const validRange = Boolean(checkIn && checkOut && new Date(checkOut) > new Date(checkIn))
  const consented = Boolean(user?.privacyConsent?.privacyPolicy)

  const availability = useQuery({
    queryKey: ['room-availability', id, checkIn, checkOut, guests],
    queryFn: () => roomsApi.availability({ checkInDate: checkIn, checkOutDate: checkOut, guests }),
    enabled: validRange,
  })

  const isFree = useMemo(
    () => Boolean(availability.data?.rooms?.some((item) => item._id === id)),
    [availability.data, id]
  )

  const total = (room?.pricePerNight || 0) * nights

  const mutation = useMutation({
    mutationFn: () =>
      bookingsApi.create({
        room: id,
        checkInDate: new Date(checkIn).toISOString(),
        checkOutDate: new Date(checkOut).toISOString(),
        guestsCount: Number(guests),
      }),
    onSuccess: (result) => {
      toast.success(`Booked. Your code is ${result.booking.confirmationCode}`)
      navigate(`/stay/bookings/${result.booking._id}`)
    },
    onError: (error) => setBookingError(getErrorMessage(error, 'We could not hold that room. Please try again.')),
  })

  if (isLoading) return <PageSkeleton />
  if (isError || !room) {
    return (
      <Card>
        <ErrorState title="Room not found" description="It may have been taken off the site. Browse the other rooms instead." onRetry={() => refetch()} />
      </Card>
    )
  }

  const blocked = ['maintenance', 'cleaning'].includes(room.status) || !room.isActive

  return (
    <div className="space-y-6">
      <Link to="/stay/rooms" className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900">
        <ArrowLeft size={13} /> All rooms
      </Link>

      <div className="grid gap-2 sm:grid-cols-[1.7fr_1fr] sm:grid-rows-2">
        <div className="overflow-hidden rounded-2xl sm:row-span-2">
          <img src={photos[0] || roomPhoto(room)} alt="" className="h-64 w-full object-cover sm:h-full" loading="eager" />
        </div>
        <div className="hidden overflow-hidden rounded-2xl sm:block">
          <img src={photos[1] || roomPhoto(room, 1)} alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
        <div className="hidden overflow-hidden rounded-2xl sm:block">
          <img src={photos[2] || roomPhoto(room, 2)} alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={ROOM_STATUS[room.status]?.tone} dot>{ROOM_STATUS[room.status]?.label}</Badge>
              <Badge tone="neutral">Floor {room.floor}</Badge>
              <Badge tone="neutral">Sleeps {room.capacity}</Badge>
            </div>
            <h1 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-stone-900">
              Room {room.roomNumber} · {meta?.label}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-stone-500">
              {room.description || meta?.blurb}
            </p>
          </header>

          <section>
            <h2 className="font-display text-sm font-semibold text-stone-900">What is in the room</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(room.amenities?.length ? room.amenities : meta?.amenities || []).map((amenity) => {
                const Icon = AMENITY_ICON(amenity)
                return (
                  <div key={amenity} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5">
                    <Icon size={14} className="text-clay-600" />
                    <span className="text-[11px] text-stone-700">{amenity}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-sand-50 p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">Good to know</h2>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-stone-600">
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-pine-500" /> Check-in from 3:00 pm, check-out by 12:00 pm. Late check-out on request.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-pine-500" /> Breakfast is served until 11:00 am in the courtyard.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-pine-500" /> Free cancellation up to 48 hours before arrival.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-pine-500" /> The room is cleaned daily between 10 am and 1 pm.</li>
            </ul>
          </section>
        </div>

        <div>
          <Card className="sticky top-24 p-5">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-xl font-semibold text-stone-900">
                {money(room.pricePerNight)}
                <span className="ml-1 text-xs font-normal text-stone-400">/ night</span>
              </p>
              {room.status === 'available' ? (
                <Badge tone="success" dot>Available</Badge>
              ) : (
                <Badge tone={ROOM_STATUS[room.status]?.tone} dot>{ROOM_STATUS[room.status]?.label}</Badge>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Field label="Check-in" htmlFor="stay-in">
                <Input
                  id="stay-in"
                  type="date"
                  value={checkIn}
                  min={toDateInput(new Date())}
                  onChange={(event) => {
                    setCheckIn(event.target.value)
                    setBookingError('')
                  }}
                />
              </Field>
              <Field label="Check-out" htmlFor="stay-out">
                <Input
                  id="stay-out"
                  type="date"
                  value={checkOut}
                  min={checkIn || toDateInput(new Date())}
                  onChange={(event) => {
                    setCheckOut(event.target.value)
                    setBookingError('')
                  }}
                />
              </Field>
            </div>

            <div className="mt-3">
              <Field label="Guests" htmlFor="stay-guests">
                <Select id="stay-guests" value={guests} onChange={(event) => setGuests(Number(event.target.value))}>
                  {Array.from({ length: room.capacity }).map((_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1} guest{index === 0 ? '' : 's'}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {validRange ? (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-sand-50 px-3 py-2 text-[11px]">
                {availability.isFetching ? (
                  <span className="text-stone-500">Checking availability…</span>
                ) : blocked ? (
                  <span className="flex items-center gap-1.5 text-amber-700">
                    <AlertCircle size={12} /> This room is off sale right now.
                  </span>
                ) : isFree ? (
                  <span className="flex items-center gap-1.5 text-pine-700">
                    <Check size={12} /> Free for {nights} night{nights === 1 ? '' : 's'}.
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-red-700">
                    <AlertCircle size={12} /> Taken for those dates. Try shifting a day.
                  </span>
                )}
              </div>
            ) : (
              <p className="mt-3 text-[11px] text-red-600">Check-out must be after check-in.</p>
            )}

            <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 text-[11px]">
              <div className="flex justify-between text-stone-500">
                <span>{money(room.pricePerNight)} × {nights || 0} nights</span>
                <span className="tabular">{money(total)}</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>City tax</span>
                <span>At checkout</span>
              </div>
              <div className="flex justify-between pt-1 font-display text-sm font-semibold text-stone-900">
                <span>Total</span>
                <span className="tabular">{money(total)}</span>
              </div>
            </div>

            {bookingError && (
              <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-[11px] leading-4 text-red-700">{bookingError}</p>
            )}

            {!consented ? (
              <div className="mt-4 rounded-lg border border-sand-200 bg-sand-50 p-3">
                <p className="flex items-start gap-2 text-[11px] leading-5 text-stone-600">
                  <Lock size={12} className="mt-0.5 shrink-0" />
                  We need your privacy consent before holding a room.
                </p>
                <Link to="/stay/profile?tab=privacy" className="mt-2 inline-flex text-[11px] font-medium text-clay-700 underline underline-offset-2">
                  Review and accept
                </Link>
              </div>
            ) : (
              <Button
                size="lg"
                className="mt-4 w-full"
                disabled={!validRange || blocked || !isFree || availability.isFetching}
                loading={mutation.isPending}
                onClick={() => {
                  setBookingError('')
                  mutation.mutate()
                }}
              >
                {isFree ? `Book for ${nights} night${nights === 1 ? '' : 's'}` : 'Not available'}
              </Button>
            )}

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-stone-400">
              <ShieldCheck size={11} /> No card charged today. Pay at the desk.
            </p>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-[10px] text-stone-400">
              <Users size={11} /> Questions? Dial 0 from your room.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
