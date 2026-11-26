import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BellRing,
  Check,
  Circle,
  ConciergeBell,
  KeyRound,
  MapPin,
  MessageSquare,
  Sparkles,
  Star,
} from 'lucide-react'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi, roomsApi } from '../../api/endpoints'
import { BOOKING_STATUS, IMAGES, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { formatDateRange, greeting, money, nightsBetween, pluralize } from '../../utils/format'

function Onboarding({ user, bookings }) {
  const steps = [
    {
      id: 'contact',
      title: 'Add your contact details',
      hint: 'So the desk can reach you if plans change.',
      done: Boolean(user?.contact && user?.address),
      to: '/stay/profile',
      cta: 'Open profile',
    },
    {
      id: 'consent',
      title: 'Review your privacy choices',
      hint: 'Decide what we keep and what we may send.',
      done: Boolean(user?.privacyConsent?.privacyPolicy),
      to: '/stay/profile?tab=privacy',
      cta: 'Review',
    },
    {
      id: 'booking',
      title: 'Book your first stay',
      hint: 'Pick a room, choose your dates, done.',
      done: bookings.length > 0,
      to: '/stay/rooms',
      cta: 'Browse rooms',
    },
  ]

  const done = steps.filter((step) => step.done).length
  const complete = done === steps.length

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[15px] font-semibold text-stone-900">
            {complete ? 'You are all set' : 'A few things before you arrive'}
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            {complete
              ? 'Everything else is optional — the desk is a tap away if you need it.'
              : `${done} of ${steps.length} done — no rush.`}
          </p>
        </div>
        <Badge tone={complete ? 'success' : 'accent'}>
          {complete ? 'Ready' : `${Math.round((done / steps.length) * 100)}%`}
        </Badge>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${complete ? 'bg-pine-500' : 'bg-clay-500'}`}
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {steps.map((step) => (
          <Link
            key={step.id}
            to={step.to}
            className={`group flex items-start gap-2.5 rounded-xl border p-3 transition-colors ${
              step.done
                ? 'border-pine-100 bg-pine-50/60'
                : 'border-sand-200 bg-white hover:bg-sand-50'
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                step.done ? 'bg-pine-700 text-white' : 'border border-sand-300 text-sand-300'
              }`}
            >
              {step.done ? <Check size={11} /> : <Circle size={7} className="fill-current" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[12px] font-medium ${step.done ? 'text-stone-500' : 'text-stone-800'}`}>
                {step.title}
              </span>
              <span className="mt-0.5 block text-[10px] leading-4 text-stone-400">{step.hint}</span>
              {!step.done && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-clay-700">
                  {step.cta} <ArrowRight size={10} />
                </span>
              )}
            </span>
          </Link>
        ))}
      </div>
    </Card>
  )
}

export default function GuestHome() {
  useDocumentTitle('Your stay')
  const { user, firstName } = useAuth()

  const bookingsQuery = useQuery({ queryKey: ['bookings'], queryFn: () => bookingsApi.list() })
  const roomsQuery = useQuery({ queryKey: ['rooms', 'featured'], queryFn: () => roomsApi.list({ isActive: true }) })

  const bookings = bookingsQuery.data?.bookings || []
  const rooms = roomsQuery.data?.rooms || []

  const active = useMemo(() => {
    const live = bookings.filter((booking) => ['reserved', 'checked_in'].includes(booking.status))
    return live.sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate))[0]
  }, [bookings])

  const recent = bookings.filter((booking) => booking._id !== active?._id).slice(0, 3)
  const featured = rooms.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl">
        <img
          src={IMAGES.lobby}
          alt="The LuxuryStay lobby"
          className="h-[300px] w-full object-cover sm:h-[340px]"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/45 to-stone-950/25" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/70">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="mt-1.5 font-display text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[34px]">
            {greeting()}, {firstName} <span className="inline-block origin-bottom-right animate-[wave_1.6s_ease-in-out_1]">👋</span>
          </h1>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-white/75">
            {active
              ? `Room ${active.room?.roomNumber} is yours from ${formatDateRange(active.checkInDate, active.checkOutDate)}. Anything you need, just ask.`
              : 'The kettle is on, the beds are made. Pick a room and we will take it from there.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/stay/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-stone-900 transition-colors hover:bg-sand-100"
            >
              {active ? 'Book another stay' : 'Find a room'}
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/stay/services"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 text-sm text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ConciergeBell size={15} />
              Ask the front desk
            </Link>
          </div>
        </div>
        <style>{`@keyframes wave{0%{transform:rotate(0)}30%{transform:rotate(14deg)}60%{transform:rotate(-6deg)}100%{transform:rotate(0)}}`}</style>
      </section>

      {/* Next stay */}
      <div className="-mt-14 px-3 sm:px-6">
        {bookingsQuery.isLoading ? (
          <Card className="flex gap-4 p-4">
            <Skeleton className="h-28 w-36 rounded-xl" />
            <div className="flex-1 space-y-2 py-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-40" />
            </div>
          </Card>
        ) : active ? (
          <Card className="overflow-hidden shadow-lift">
            <div className="grid sm:grid-cols-[220px_1fr]">
              <img src={roomPhoto(active.room || {})} alt="" className="h-40 w-full object-cover sm:h-full" loading="lazy" />
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay-600">Next stay</p>
                  <StatusBadge map={BOOKING_STATUS} value={active.status} />
                </div>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-stone-900">
                  {ROOM_TYPES[active.room?.type]?.label || active.room?.type} · Room {active.room?.roomNumber}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {formatDateRange(active.checkInDate, active.checkOutDate)} · {pluralize(nightsBetween(active.checkInDate, active.checkOutDate), 'night')} · {pluralize(active.guestsCount, 'guest')}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-500">
                  <span className="inline-flex items-center gap-1"><MapPin size={11} /> 14 Harbour Walk</span>
                  <span className="inline-flex items-center gap-1"><KeyRound size={11} /> Check-in from 3pm</span>
                  <span className="font-mono">{active.confirmationCode}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/stay/bookings/${active._id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 text-xs font-medium text-white hover:bg-stone-800"
                  >
                    View stay <ArrowRight size={13} />
                  </Link>
                  <Link
                    to="/stay/services"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-3.5 text-xs text-stone-700 hover:bg-sand-50"
                  >
                    Add a service
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col items-start gap-4 p-5 shadow-lift sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sand-100 text-clay-600">
                <Sparkles size={17} />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-stone-900">No stay on the books</p>
                <p className="text-xs text-stone-500">The good rooms go first on Fridays.</p>
              </div>
            </div>
            <Link
              to="/stay/rooms"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800"
            >
              See availability <ArrowRight size={13} />
            </Link>
          </Card>
        )}
      </div>

      <Onboarding user={user} bookings={bookings} />

      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-100 text-clay-600">
            <BellRing size={15} />
          </span>
          <div>
            <p className="text-xs font-medium text-stone-800">One number, any hour</p>
            <p className="text-[11px] leading-5 text-stone-500">
              Dial 0 from the room phone, or send a request here. A person answers — not a menu.
            </p>
          </div>
        </div>
        <Link to="/stay/services" className="inline-flex items-center gap-1 text-xs font-medium text-clay-700 hover:underline">
          Send a request <ArrowRight size={12} />
        </Link>
      </div>

      {/* Feature grid — deliberately uneven */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link to="/stay/rooms" className="group relative overflow-hidden rounded-2xl md:col-span-2">
          <img src={IMAGES.pool} alt="The pool terrace" className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/70 via-stone-950/25 to-transparent" />
          <div className="absolute inset-y-0 left-0 flex max-w-[280px] flex-col justify-center p-6">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Rooms &amp; suites</p>
            <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-white">
              Five ways to sleep well
            </h2>
            <p className="mt-1 text-xs leading-5 text-white/70">
              From a quiet single to the corner suite with the deep tub.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white">
              Browse rooms <ArrowRight size={12} />
            </span>
          </div>
        </Link>

        <div className="grid gap-4">
          <Link to="/stay/services" className="group rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-card">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-clay-50 text-clay-600">
              <ConciergeBell size={15} />
            </span>
            <p className="mt-2.5 font-display text-sm font-semibold text-stone-900">Room service</p>
            <p className="mt-0.5 text-[11px] leading-4 text-stone-500">A late sandwich, a wake-up call, a car to the airport.</p>
          </Link>
          <Link to="/stay/feedback" className="group rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-card">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand-100 text-amber-600">
              <Star size={15} />
            </span>
            <p className="mt-2.5 font-display text-sm font-semibold text-stone-900">Tell us how it went</p>
            <p className="mt-0.5 text-[11px] leading-4 text-stone-500">Two minutes now saves the next guest a bad pillow.</p>
          </Link>
        </div>
      </section>

      {/* Featured rooms */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-stone-900">Rooms with a view</h2>
            <p className="text-xs text-stone-500">A few that are free this week.</p>
          </div>
          <Link to="/stay/rooms" className="text-xs font-medium text-clay-700 hover:underline">All rooms</Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roomsQuery.isLoading &&
            Array.from({ length: 3 }).map((_, index) => (
              <Card key={index} className="overflow-hidden">
                <Skeleton className="h-40 w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </Card>
            ))}

          {!roomsQuery.isLoading && featured.length === 0 && (
            <Card className="col-span-full p-6 text-center text-xs text-stone-500">
              No rooms are published right now. The desk can still help — call +1 (415) 555-0134.
            </Card>
          )}

          {featured.map((room) => (
            <Link key={room._id} to={`/stay/rooms/${room._id}`} className="group">
              <Card className="overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lift">
                <div className="relative">
                  <img src={roomPhoto(room, Number(room.roomNumber) % 3)} alt="" className="h-40 w-full object-cover" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                    Sleeps {room.capacity}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-semibold text-stone-900">{ROOM_TYPES[room.type]?.label} room</p>
                      <p className="mt-0.5 text-[11px] text-stone-500">Room {room.roomNumber} · Floor {room.floor}</p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="font-display text-sm font-semibold text-stone-900">{money(room.pricePerNight)}</span>
                      <span className="block text-[10px] text-stone-400">per night</span>
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent stays */}
      {recent.length > 0 && (
        <section>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-lg font-semibold text-stone-900">Where you have been</h2>
            <Link to="/stay/bookings" className="text-xs font-medium text-clay-700 hover:underline">All stays</Link>
          </div>
          <Card className="divide-y divide-stone-100">
            {recent.map((booking) => (
              <Link key={booking._id} to={`/stay/bookings/${booking._id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-sand-50">
                <img src={roomPhoto(booking.room || {})} alt="" className="h-10 w-14 rounded-lg object-cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-stone-800">
                    Room {booking.room?.roomNumber} · {ROOM_TYPES[booking.room?.type]?.label}
                  </p>
                  <p className="text-[11px] text-stone-400">{formatDateRange(booking.checkInDate, booking.checkOutDate)}</p>
                </div>
                <StatusBadge map={BOOKING_STATUS} value={booking.status} />
              </Link>
            ))}
          </Card>
        </section>
      )}

      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <MessageSquare size={16} className="text-stone-400" />
          <p className="text-xs text-stone-600">Something not right? Tell us before you leave — it is easier to fix in person.</p>
        </div>
        <Link to="/stay/help" className="text-xs font-medium text-clay-700 hover:underline">Get help</Link>
      </div>
    </div>
  )
}
