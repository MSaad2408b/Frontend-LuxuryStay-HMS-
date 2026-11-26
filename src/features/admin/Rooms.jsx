import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { BedDouble, MoreHorizontal, Pencil, Plus, Power, Wrench } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { DataTable } from '../../components/ui/DataTable'
import { Dropdown } from '../../components/ui/Dropdown'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { roomsApi } from '../../api/endpoints'
import { ROOM_STATUS, ROOM_TYPES, roomPhoto } from '../../utils/constants'
import { roomSchema } from '../../utils/validation'
import { getErrorMessage } from '../../utils/cn'
import { money } from '../../utils/format'

const STATUS_OPTIONS = Object.entries(ROOM_STATUS).map(([value, meta]) => ({ value, label: meta.label }))

function RoomModal({ room, open, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(room)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      roomNumber: '',
      type: 'double',
      floor: 1,
      capacity: 2,
      pricePerNight: 180,
      status: 'available',
      description: '',
      amenities: '',
    },
  })

  useEffect(() => {
    if (!open) return
    reset(
      room
        ? {
            roomNumber: room.roomNumber || '',
            type: room.type || 'double',
            floor: room.floor ?? 0,
            capacity: room.capacity ?? 2,
            pricePerNight: room.pricePerNight ?? 0,
            status: room.status || 'available',
            description: room.description || '',
            amenities: (room.amenities || []).join(', '),
          }
        : {
            roomNumber: '',
            type: 'double',
            floor: 1,
            capacity: 2,
            pricePerNight: 180,
            status: 'available',
            description: '',
            amenities: '',
          }
    )
  }, [open, room, reset])

  const mutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        roomNumber: values.roomNumber.trim(),
        type: values.type,
        floor: Number(values.floor),
        capacity: Number(values.capacity),
        pricePerNight: Number(values.pricePerNight),
        status: values.status,
        description: values.description || '',
        amenities: (values.amenities || '')
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      }
      return isEdit ? roomsApi.update(room._id, payload) : roomsApi.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room-stats'] })
      toast.success(isEdit ? 'Room updated' : 'Room added to inventory')
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not save the room')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit room ${room?.roomNumber}` : 'Add a room'}
      description={isEdit ? 'Changes apply to future bookings. Existing reservations keep their rate.' : 'It appears in the guest catalogue as soon as it is active.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="room-form" variant="accent" loading={mutation.isPending}>
            {isEdit ? 'Save changes' : 'Add room'}
          </Button>
        </>
      }
    >
      <form id="room-form" className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Room number" htmlFor="roomNumber" error={errors.roomNumber?.message} required>
            <Input id="roomNumber" placeholder="e.g. 412" {...register('roomNumber')} />
          </Field>
          <Field label="Type" htmlFor="type" error={errors.type?.message} required>
            <Select id="type" {...register('type')}>
              {Object.entries(ROOM_TYPES).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Floor" htmlFor="floor" error={errors.floor?.message} required>
            <Input id="floor" type="number" min={0} {...register('floor')} />
          </Field>
          <Field label="Sleeps" htmlFor="capacity" error={errors.capacity?.message} required>
            <Input id="capacity" type="number" min={1} {...register('capacity')} />
          </Field>
          <Field label="Rate / night" htmlFor="pricePerNight" error={errors.pricePerNight?.message} hint="USD" required>
            <Input id="pricePerNight" type="number" min={0} step="1" {...register('pricePerNight')} />
          </Field>
        </div>
        <Field label="Status" htmlFor="status" error={errors.status?.message}>
          <Select id="status" {...register('status')}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description?.message} hint="Shown to guests in the room catalogue.">
          <Textarea id="description" rows={2} placeholder="Corner windows, deep tub, very quiet." {...register('description')} />
        </Field>
        <Field label="Amenities" htmlFor="amenities" error={errors.amenities?.message} hint="Comma separated — e.g. Wi-Fi, Balcony, Nespresso">
          <Input id="amenities" placeholder="Wi-Fi, Balcony, Nespresso" {...register('amenities')} />
        </Field>
      </form>
    </Modal>
  )
}

export default function AdminRooms() {
  useDocumentTitle('Rooms')
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [activeFilter, setActiveFilter] = useState('active')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(params.get('new') === '1')

  useEffect(() => {
    if (params.get('new') === '1') {
      setCreating(true)
      params.delete('new')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const queryParams = {
    status: statusFilter === 'all' ? undefined : statusFilter,
    type: typeFilter === 'all' ? undefined : typeFilter,
    isActive: activeFilter === 'all' ? undefined : activeFilter === 'active',
  }

  const { data, isLoading } = useQuery({
    queryKey: ['rooms', queryParams],
    queryFn: () => roomsApi.list(queryParams),
  })
  const statsQuery = useQuery({ queryKey: ['room-stats'], queryFn: roomsApi.stats })

  const rooms = data?.rooms || []
  const stats = statsQuery.data?.stats || []

  const totals = useMemo(() => {
    const map = stats.reduce((acc, row) => ({ ...acc, [row._id]: row.count }), {})
    return {
      total: stats.reduce((sum, row) => sum + row.count, 0),
      available: map.available || 0,
      occupied: map.occupied || 0,
      cleaning: map.cleaning || 0,
      maintenance: map.maintenance || 0,
    }
  }, [stats])

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => roomsApi.setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room-stats'] })
      toast.success('Room status updated')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update the status')),
  })

  const deactivate = async (room) => {
    const ok = await confirm({
      title: `Take room ${room.roomNumber} out of service?`,
      description:
        'The room is deactivated, not deleted — its history and past invoices stay. You can reactivate it later by editing isActive via the API.',
      confirmLabel: 'Deactivate room',
    })
    if (!ok) return
    try {
      await roomsApi.deactivate(room._id)
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room-stats'] })
      toast.success(`Room ${room.roomNumber} deactivated`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not deactivate the room'))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Rooms"
        description="Inventory, rates and the live board. Housekeeping and maintenance move these statuses for you."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} />
            Add room
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Rooms', value: totals.total, tone: 'neutral' },
          { label: 'Available', value: totals.available, tone: 'success' },
          { label: 'Occupied', value: totals.occupied, tone: 'accent' },
          { label: 'Cleaning', value: totals.cleaning, tone: 'warning' },
          { label: 'Maintenance', value: totals.maintenance, tone: 'danger' },
        ].map((item) => (
          <div key={item.label} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <p className="flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    item.tone === 'success' ? '#10B981'
                    : item.tone === 'accent' ? '#F59E0B'
                    : item.tone === 'warning' ? '#A78BFA'
                    : item.tone === 'danger' ? '#F43F5E'
                    : '#5E6E8C',
                }}
              />
              {item.label}
            </p>
            <p className="mt-1.5 font-display text-xl font-semibold text-[var(--text)] tabular">{item.value}</p>
          </div>
        ))}
      </div>

      <DataTable
        rows={rooms}
        loading={isLoading}
        searchKeys={['roomNumber', 'description']}
        searchPlaceholder="Search room number…"
        onRowClick={(row) => setEditing(row)}
        toolbar={
          <>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 w-[136px] text-xs" aria-label="Filter by status">
              <option value="all">Any status</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Select>
            <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-8 w-[120px] text-xs" aria-label="Filter by type">
              <option value="all">All types</option>
              {Object.entries(ROOM_TYPES).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
            <Select value={activeFilter} onChange={(event) => setActiveFilter(event.target.value)} className="h-8 w-[118px] text-xs" aria-label="Filter by availability">
              <option value="active">Active only</option>
              <option value="inactive">Inactive</option>
              <option value="all">Everything</option>
            </Select>
          </>
        }
        empty={
          <div className="px-6 py-12 text-center">
            <p className="font-display text-sm font-semibold text-[var(--text)]">No rooms match</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Try “Everything” or another room type — or add a room to the inventory.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setCreating(true)}>
              <Plus size={13} /> Add room
            </Button>
          </div>
        }
        columns={[
          {
            key: 'roomNumber',
            header: 'Room',
            sortable: true,
            render: (row) => (
              <div className="flex items-center gap-2.5">
                <img
                  src={roomPhoto(row)}
                  alt=""
                  className="h-9 w-12 shrink-0 rounded-sm object-cover"
                  loading="lazy"
                />
                <div>
                  <p className="font-mono text-[12px] font-medium text-[var(--text)]">{row.roomNumber}</p>
                  <p className="text-[10px] capitalize text-[var(--muted)]">{ROOM_TYPES[row.type]?.label || row.type} · Floor {row.floor}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'capacity',
            header: 'Sleeps',
            sortable: true,
            align: 'center',
            render: (row) => <span className="tabular text-[12px]">{row.capacity}</span>,
          },
          {
            key: 'pricePerNight',
            header: 'Rate',
            sortable: true,
            align: 'right',
            render: (row) => (
              <span className="tabular text-[12px] text-[var(--text)]">
                {money(row.pricePerNight)}
                <span className="ml-1 text-[10px] text-[var(--muted)]">/ night</span>
              </span>
            ),
          },
          {
            key: 'amenities',
            header: 'Amenities',
            headerClassName: 'hidden xl:table-cell',
            cellClassName: 'hidden xl:table-cell',
            render: (row) => (
              <div className="flex max-w-[200px] flex-wrap gap-1">
                {(row.amenities || []).slice(0, 3).map((amenity) => (
                  <span key={amenity} className="rounded-sm bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] text-[var(--text-soft)]">
                    {amenity}
                  </span>
                ))}
                {(row.amenities || []).length > 3 && (
                  <span className="text-[10px] text-[var(--muted)]">+{row.amenities.length - 3}</span>
                )}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (row) => <StatusBadge map={ROOM_STATUS} value={row.status} />,
          },
          {
            key: 'isActive',
            header: 'Active',
            headerClassName: 'hidden lg:table-cell',
            cellClassName: 'hidden lg:table-cell',
            render: (row) => (
              <Badge tone={row.isActive ? 'success' : 'neutral'}>{row.isActive ? 'Yes' : 'No'}</Badge>
            ),
          },
          {
            key: 'actions',
            header: '',
            align: 'right',
            render: (row) => (
              <Dropdown
                trigger={
                  <span className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]">
                    <MoreHorizontal size={15} />
                  </span>
                }
                items={[
                  { label: 'Edit room', icon: Pencil, onClick: () => setEditing(row) },
                  { separator: true },
                  ...['available', 'cleaning', 'maintenance', 'occupied'].map((status) => ({
                    label: `Mark ${ROOM_STATUS[status].label.toLowerCase()}`,
                    icon: status === 'maintenance' ? Wrench : BedDouble,
                    disabled: row.status === status,
                    onClick: () => statusMutation.mutate({ id: row._id, status }),
                  })),
                  { separator: true },
                  { label: 'Deactivate', icon: Power, danger: true, onClick: () => deactivate(row) },
                ]}
              />
            ),
          },
        ]}
      />

      <Card className="flex items-start gap-3 p-4">
        <Wrench size={15} className="mt-0.5 text-[var(--muted)]" />
        <p className="text-xs leading-5 text-[var(--muted)]">
          Status changes broadcast over the server-sent events stream, so the front desk board updates without a
          refresh. Checkout and housekeeping completion also move rooms automatically.
        </p>
      </Card>

      <RoomModal open={creating} room={null} onClose={() => setCreating(false)} />
      {editing && <RoomModal open room={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
