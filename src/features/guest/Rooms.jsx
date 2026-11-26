import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, SlidersHorizontal, Users } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Select } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { roomsApi } from '../../api/endpoints'
import { ROOM_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { money } from '../../utils/format'

export default function GuestRooms() {
  useDocumentTitle('Rooms & suites')
  const [type, setType] = useState('all')
  const [guests, setGuests] = useState('any')
  const [sort, setSort] = useState('recommended')

  const { data, isLoading } = useQuery({
    queryKey: ['rooms', 'catalogue'],
    queryFn: () => roomsApi.list({ isActive: true }),
  })

  const rooms = data?.rooms || []

  const visible = useMemo(() => {
    let list = rooms
    if (type !== 'all') list = list.filter((room) => room.type === type)
    if (guests !== 'any') list = list.filter((room) => room.capacity >= Number(guests))
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.pricePerNight - b.pricePerNight)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.pricePerNight - a.pricePerNight)
    if (sort === 'space') list = [...list].sort((a, b) => b.capacity - a.capacity)
    return list
  }, [rooms, type, guests, sort])

  return (
    <div className="space-y-6">
      <header className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">Rooms &amp; suites</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-stone-900 sm:text-[30px]">
          A room that fits the trip
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">
          Every room has good linen, blackout curtains and a kettle. The rest is a matter of how much space you
          want.
        </p>
      </header>

      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setType('all')}
            className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
              type === 'all' ? 'bg-stone-900 text-white' : 'text-stone-500 hover:bg-sand-100'
            }`}
          >
            All rooms
          </button>
          {Object.entries(ROOM_TYPES).map(([value, meta]) => (
            <button
              key={value}
              type="button"
              onClick={() => setType(value)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                type === value ? 'bg-stone-900 text-white' : 'text-stone-500 hover:bg-sand-100'
              }`}
            >
              {meta.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Select value={guests} onChange={(event) => setGuests(event.target.value)} className="h-9 w-[130px] text-xs" aria-label="Guests">
            <option value="any">Any party</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>{value}+ guests</option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 w-[150px] text-xs" aria-label="Sort">
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="space">Most space</option>
          </Select>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-stone-400">
        <SlidersHorizontal size={12} /> {visible.length} room{visible.length === 1 ? '' : 's'} shown
      </p>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <Skeleton className="h-44 w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
            </Card>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState
            art="search"
            title="No rooms fit that combination"
            description="Try a larger party size or a different room type. The desk can also combine rooms."
            action={
              <button
                type="button"
                onClick={() => {
                  setType('all')
                  setGuests('any')
                }}
                className="text-xs font-medium text-clay-700 underline underline-offset-4"
              >
                Clear filters
              </button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((room) => {
            const meta = ROOM_TYPES[room.type]
            const available = room.status === 'available'
            return (
              <Link key={room._id} to={`/stay/rooms/${room._id}`} className="group">
                <Card className="h-full overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lift">
                  <div className="relative">
                    <img src={roomPhoto(room, Number(room.roomNumber) % 3)} alt={`${meta?.label} room ${room.roomNumber}`} className="h-44 w-full object-cover" loading="lazy" />
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-medium text-stone-700">
                        Room {room.roomNumber}
                      </span>
                      <Badge tone={ROOM_STATUS[room.status]?.tone} dot>
                        {ROOM_STATUS[room.status]?.label}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-semibold text-stone-900">{meta?.label} room</h2>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-stone-500">
                          {room.description || meta?.blurb}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-display text-base font-semibold text-stone-900">{money(room.pricePerNight)}</p>
                        <p className="text-[10px] text-stone-400">per night</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sand-50 px-2 py-0.5 text-[10px] text-stone-600">
                        <Users size={10} /> Sleeps {room.capacity}
                      </span>
                      {(room.amenities || []).slice(0, 2).map((amenity) => (
                        <span key={amenity} className="rounded-full bg-sand-50 px-2 py-0.5 text-[10px] text-stone-600">
                          {amenity}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                      <span className="text-[11px] text-stone-400">
                        {available ? 'Free cancellation until 48h before' : 'Currently unavailable'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-clay-700">
                        View room <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      <div className="rounded-2xl bg-sand-50 px-5 py-4">
        <p className="text-xs leading-5 text-stone-600">
          <span className="font-medium text-stone-800">Rates include breakfast and Wi-Fi.</span> City tax is added at
          checkout. If you are staying more than five nights, ask the desk about the weekly rate.
        </p>
      </div>
    </div>
  )
}
