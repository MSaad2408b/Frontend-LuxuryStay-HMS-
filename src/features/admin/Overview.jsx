import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  ConciergeBell,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminApi, bookingsApi, reportsApi } from '../../api/endpoints'
import { BOOKING_STATUS, ROOM_STATUS, statusMeta } from '../../utils/constants'
import { compactMoney, formatDateRange, money, monthLabel, nightsBetween } from '../../utils/format'

const ROOM_COLORS = {
  available: '#10B981',
  occupied: '#F59E0B',
  reserved: '#38BDF8',
  cleaning: '#A78BFA',
  maintenance: '#F43F5E',
}

const ChartTooltip = ({ active, payload, label, currency }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-[#22304A] bg-[#0E1626] px-2.5 py-2 shadow-pop">
      <p className="text-[10px] uppercase tracking-wider text-[#7F90AC]">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="mt-0.5 text-[11px] text-[#E8EDF6]">
          <span style={{ color: entry.color }}>●</span> {entry.name}:{' '}
          <span className="tabular">{currency ? money(entry.value) : entry.value}</span>
        </p>
      ))}
    </div>
  )
}

const uptimeLabel = (seconds = 0) => {
  const hours = Math.floor(seconds / 3600)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ${hours % 24}h`
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

export default function AdminOverview() {
  useDocumentTitle('Overview')
  const navigate = useNavigate()

  const dashboard = useQuery({ queryKey: ['reports', 'dashboard'], queryFn: () => reportsApi.dashboard() })
  const revenue = useQuery({ queryKey: ['reports', 'revenue'], queryFn: () => reportsApi.revenue() })
  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: adminApi.overview })
  const health = useQuery({ queryKey: ['health'], queryFn: adminApi.health, refetchInterval: 60000 })
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: () => bookingsApi.list() })

  const summary = dashboard.data?.summary
  const series = revenue.data?.revenueByMonth || []
  const bookingsList = bookings.data?.bookings || []

  const revenueSeries = useMemo(
    () =>
      series.map((row) => ({
        label: monthLabel(row._id.year, row._id.month),
        revenue: row.revenue,
        invoices: row.invoices,
      })),
    [series]
  )

  const spark = revenueSeries.slice(-6).map((row) => row.revenue)
  const last = revenueSeries.at(-1)?.revenue || 0
  const previous = revenueSeries.at(-2)?.revenue || 0
  const revenueDelta = previous ? Number((((last - previous) / previous) * 100).toFixed(1)) : undefined

  const roomData = (overview.data?.roomsByStatus || []).map((row) => ({
    name: statusMeta(ROOM_STATUS, row._id).label,
    status: row._id,
    value: row.count,
  }))

  const bookingStatusData = (overview.data?.bookingsByStatus || []).map((row) => ({
    name: statusMeta(BOOKING_STATUS, row._id).label,
    count: row.count,
  }))

  const open = overview.data?.openRequests
  const openTotal = (open?.maintenance || 0) + (open?.services || 0) + (open?.housekeeping || 0)

  const today = new Date().toDateString()
  const arrivals = bookingsList.filter(
    (booking) => booking.status === 'reserved' && new Date(booking.checkInDate).toDateString() === today
  )
  const departures = bookingsList.filter(
    (booking) => booking.status === 'checked_in' && new Date(booking.checkOutDate).toDateString() === today
  )

  if (dashboard.isLoading) return <PageSkeleton />

  if (dashboard.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => dashboard.refetch()} />
      </Card>
    )
  }

  const errorRate = health.data?.requests
    ? Number(((health.data.errors / health.data.requests) * 100).toFixed(2))
    : 0

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
        title="Control room"
        description="The floor, the money and the open tickets — before the first guest comes down for coffee."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => dashboard.refetch()} loading={dashboard.isFetching}>
              <RefreshCw size={13} />
              Refresh
            </Button>
            <Link to="/admin/bookings?new=1">
              <Button variant="accent" size="sm">
                <Plus size={14} />
                New booking
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue collected"
          value={money(summary?.totalRevenue || 0)}
          delta={revenueDelta}
          deltaLabel="vs previous month"
          trend={spark}
          icon={TrendingUp}
        />
        <StatCard
          label="Occupancy"
          value={summary?.occupancyRate ?? 0}
          unit="%"
          hint={`${summary?.occupiedRooms ?? 0} of ${summary?.totalRooms ?? 0} rooms sold`}
          icon={BedDouble}
          accent="#38BDF8"
        />
        <StatCard
          label="Active bookings"
          value={summary?.activeBookings ?? 0}
          hint={`${summary?.totalBookings ?? 0} total in the ledger`}
          icon={CalendarDays}
          accent="#10B981"
        />
        <StatCard
          label="Open requests"
          value={openTotal}
          hint={`${open?.maintenance || 0} maintenance · ${open?.services || 0} service · ${open?.housekeeping || 0} cleaning`}
          icon={ConciergeBell}
          accent="#F43F5E"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Revenue by month"
            subtitle="Paid and part-paid invoices, grouped by issue date."
            action={
              <Badge tone="success" dot>
                {money(last)} this month
              </Badge>
            }
          />
          <div className="relative h-[248px] px-2 pb-4 pt-5">
            {revenueSeries.length === 0 && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 text-center">
                <TrendingUp size={18} className="text-[#3A4A69]" />
                <p className="text-xs text-[#B7C3D6]">No revenue recorded yet</p>
                <p className="max-w-[260px] text-[10px] leading-4 text-[#5E6E8C]">
                  Check out a stay or raise an invoice and this chart fills in automatically.
                </p>
              </div>
            )}
            {revenueSeries.length < 3 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={{ stroke: '#1E2A41' }} tickLine={false} dy={6} />
                  <YAxis tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={false} tickLine={false} width={54} tickFormatter={(value) => compactMoney(value)} />
                  <Tooltip content={<ChartTooltip currency />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#7F90AC', fontSize: 10 }}
                  axisLine={{ stroke: '#1E2A41' }}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: '#7F90AC', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                  tickFormatter={(value) => compactMoney(value)}
                />
                <Tooltip content={<ChartTooltip currency />} cursor={{ stroke: '#2A3A57', strokeDasharray: '3 3' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#F59E0B"
                  strokeWidth={1.8}
                  fill="url(#revenueFill)"
                  activeDot={{ r: 3.5, fill: '#F59E0B', stroke: '#0B1220', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Room status" subtitle="Live from housekeeping and the front desk." />
          <div className="relative h-[180px] px-4 pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roomData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={72}
                  paddingAngle={2}
                  stroke="none"
                >
                  {roomData.map((entry) => (
                    <Cell key={entry.status} fill={ROOM_COLORS[entry.status] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-3">
              <span className="font-display text-xl font-semibold text-[#E8EDF6] tabular">
                {summary?.occupancyRate ?? 0}%
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#7F90AC]">sold</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-5 pb-5 pt-2">
            {roomData.map((entry) => (
              <div key={entry.status} className="flex items-center gap-2 text-[11px] text-[#93A3BF]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: ROOM_COLORS[entry.status] || '#64748B' }}
                />
                <span className="flex-1 truncate">{entry.name}</span>
                <span className="tabular text-[#D5DEEC]">{entry.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center justify-between px-5 pt-4">
              <div>
                <h3 className="font-display text-[15px] font-semibold text-[var(--text)]">Recent bookings</h3>
                <p className="mt-0.5 text-xs text-[var(--muted)]">Newest first — the last five reservations created.</p>
              </div>
              <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-2xs font-medium text-accent hover:underline">
                All bookings <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="mt-3">
              <DataTable
                className="rounded-none border-0 shadow-none"
                rows={bookingsList.slice(0, 5)}
                loading={bookings.isLoading}
                searchable={false}
                pageSize={5}
                onRowClick={(row) => navigate(`/admin/bookings/${row._id}`)}
                columns={[
                  {
                    key: 'confirmationCode',
                    header: 'Code',
                    render: (row) => <span className="font-mono text-[11px] text-[var(--text)]">{row.confirmationCode}</span>,
                  },
                  {
                    key: 'guest',
                    header: 'Guest',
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
                    render: (row) => (
                      <span className="text-[12px]">
                        {row.room?.roomNumber} <span className="text-[var(--muted)]">· {row.room?.type}</span>
                      </span>
                    ),
                  },
                  {
                    key: 'dates',
                    header: 'Dates',
                    render: (row) => (
                      <span className="whitespace-nowrap text-[11px] text-[var(--muted)]">
                        {formatDateRange(row.checkInDate, row.checkOutDate)}
                        <span className="ml-1 opacity-70">({nightsBetween(row.checkInDate, row.checkOutDate)}n)</span>
                      </span>
                    ),
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (row) => <StatusBadge map={BOOKING_STATUS} value={row.status} />,
                  },
                ]}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Arrivals today</p>
                <Badge tone="info">{arrivals.length}</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {arrivals.length === 0 && <p className="text-xs text-[var(--muted)]">No arrivals on the books for today.</p>}
                {arrivals.slice(0, 3).map((booking) => (
                  <div key={booking._id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-[var(--text)]">{booking.guest?.name}</span>
                    <span className="shrink-0 text-[10px] text-[var(--muted)]">Room {booking.room?.roomNumber}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Departures today</p>
                <Badge tone="warning">{departures.length}</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {departures.length === 0 && <p className="text-xs text-[var(--muted)]">Nobody checks out today.</p>}
                {departures.slice(0, 3).map((booking) => (
                  <div key={booking._id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-[var(--text)]">{booking.guest?.name}</span>
                    <span className="shrink-0 text-[10px] text-[var(--muted)]">Room {booking.room?.roomNumber}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title="Bookings by status" subtitle="Every reservation in the system." />
            <div className="h-[172px] px-2 pb-4 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingStatusData} margin={{ top: 0, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#7F90AC', fontSize: 9 }} axisLine={false} tickLine={false} interval={0} />
                  <YAxis tick={{ fill: '#7F90AC', fontSize: 9 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="count" name="Bookings" fill="#38BDF8" radius={[3, 3, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[13px] font-semibold text-[var(--text)]">System health</h3>
              <Badge tone={health.data?.status === 'ok' ? 'success' : 'danger'} dot>
                {health.data?.status === 'ok' ? 'Operational' : 'Degraded'}
              </Badge>
            </div>
            <dl className="mt-3 space-y-2 text-[11px]">
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Database</dt>
                <dd className="text-[var(--text-soft)]">{health.data?.database || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Uptime</dt>
                <dd className="tabular text-[var(--text-soft)]">{uptimeLabel(health.data?.uptimeSeconds)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Requests served</dt>
                <dd className="tabular text-[var(--text-soft)]">{health.data?.requests ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Avg response</dt>
                <dd className="tabular text-[var(--text-soft)]">{health.data?.averageResponseMs ?? 0} ms</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Error rate</dt>
                <dd className="tabular text-[var(--text-soft)]">{errorRate}%</dd>
              </div>
            </dl>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#1B2740]">
              <div
                className="h-full rounded-full bg-mint transition-all"
                style={{ width: `${Math.min(100, Math.max(4, 100 - errorRate))}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-[var(--muted)]">
              Polled from <code className="text-[10px]">/api/health</code> every minute.
            </p>
          </Card>

          <Card className="p-4">
            <h3 className="font-display text-[13px] font-semibold text-[var(--text)]">Open work</h3>
            <div className="mt-3 space-y-3">
              {[
                { label: 'Maintenance', value: open?.maintenance || 0, icon: Wrench, to: '/admin/maintenance' },
                { label: 'Service requests', value: open?.services || 0, icon: ConciergeBell, to: '/admin/service-requests' },
                { label: 'Housekeeping', value: open?.housekeeping || 0, icon: Activity, to: '/admin/housekeeping' },
              ].map((row) => (
                <Link key={row.label} to={row.to} className="flex items-center gap-2.5 text-[11px] text-[var(--text-soft)] hover:text-[var(--text)]">
                  <row.icon size={13} className="text-[var(--muted)]" />
                  <span className="flex-1">{row.label}</span>
                  <span className="tabular text-[var(--text)]">{row.value}</span>
                  <ArrowUpRight size={11} className="text-[var(--muted)]" />
                </Link>
              ))}
            </div>
          </Card>

          <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[#22304A] bg-[#0E1626] px-3.5 py-3">
            <Users size={14} className="text-accent" />
            <p className="text-[11px] leading-4 text-[#93A3BF]">
              {overview.data?.usersByRole?.find((row) => row._id === 'guest')?.count ?? 0} guest profiles on file.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
