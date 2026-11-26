import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { Download, TrendingUp } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { Input, Select } from '../../components/ui/Input'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { reportsApi } from '../../api/endpoints'
import { ROOM_TYPES } from '../../utils/constants'
import { compactMoney, downloadBlob, money, monthLabel } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-[#22304A] bg-[#0E1626] px-2.5 py-2 shadow-pop">
      <p className="text-[10px] uppercase tracking-wider text-[#7F90AC]">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="mt-0.5 text-[11px] text-[#E8EDF6]">
          <span style={{ color: entry.color }}>●</span> {entry.name}:{' '}
          <span className="tabular">{entry.name === 'Revenue' ? money(entry.value) : entry.value}</span>
        </p>
      ))}
    </div>
  )
}

const QUICK_RANGES = [
  { id: 'all', label: 'All time' },
  { id: '30', label: 'Last 30 days' },
  { id: '90', label: 'Last 90 days' },
  { id: '365', label: 'This year' },
]

const rangeFor = (id) => {
  if (id === 'all') return { from: '', to: '' }
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - Number(id))
  const fmt = (date) => date.toISOString().slice(0, 10)
  return { from: fmt(from), to: fmt(to) }
}

export default function AdminReports() {
  useDocumentTitle('Reports')
  const [rangeId, setRangeId] = useState('all')
  const [range, setRange] = useState({ from: '', to: '' })
  const [metric, setMetric] = useState('bookings')
  const [groupBy, setGroupBy] = useState('month')
  const [exporting, setExporting] = useState('')

  const params = { from: range.from || undefined, to: range.to || undefined }

  const dashboard = useQuery({ queryKey: ['reports', 'dashboard', params], queryFn: () => reportsApi.dashboard(params) })
  const revenue = useQuery({ queryKey: ['reports', 'revenue', params], queryFn: () => reportsApi.revenue(params) })
  const byService = useQuery({ queryKey: ['reports', 'by-service', params], queryFn: () => reportsApi.revenueByService(params) })
  const occupancy = useQuery({ queryKey: ['reports', 'occupancy-type', params], queryFn: () => reportsApi.occupancyByType(params) })
  const pricing = useQuery({ queryKey: ['reports', 'pricing'], queryFn: reportsApi.pricing })
  const forecast = useQuery({ queryKey: ['reports', 'forecast'], queryFn: () => reportsApi.forecast(6) })
  const custom = useQuery({
    queryKey: ['reports', 'custom', metric, groupBy, params],
    queryFn: () => reportsApi.custom({ metric, groupBy, ...params }),
  })

  const summary = dashboard.data?.summary

  const revenueSeries = useMemo(
    () =>
      (revenue.data?.revenueByMonth || []).map((row) => ({
        label: monthLabel(row._id.year, row._id.month),
        revenue: row.revenue,
        invoices: row.invoices,
      })),
    [revenue.data]
  )

  const serviceData = (byService.data?.revenueByService || []).map((row) => ({
    name: row.type,
    revenue: row.revenue,
    items: row.items,
  }))

  const applyQuickRange = (id) => {
    setRangeId(id)
    setRange(rangeFor(id))
  }

  const exportCsv = async (kind, filename) => {
    setExporting(kind)
    try {
      const blob = await reportsApi.exportCsv(`${kind}/export`, params)
      downloadBlob(blob, filename)
      toast.success(`${filename} downloaded`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Export failed'))
    } finally {
      setExporting('')
    }
  }

  const pricingRows = pricing.data?.insights || []
  const customRows = custom.data?.rows || []

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insight"
        title="Reports"
        description="Revenue, occupancy and what guests think — straight from the ledger. Exports are plain CSV."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => exportCsv('occupancy', 'occupancy-report.csv')} loading={exporting === 'occupancy'}>
              <Download size={13} /> Occupancy
            </Button>
            <Button variant="secondary" size="sm" onClick={() => exportCsv('revenue', 'revenue-report.csv')} loading={exporting === 'revenue'}>
              <Download size={13} /> Revenue
            </Button>
            <Button variant="secondary" size="sm" onClick={() => exportCsv('feedback', 'feedback-report.csv')} loading={exporting === 'feedback'}>
              <Download size={13} /> Feedback
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-end gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-3">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_RANGES.map((quick) => (
            <button
              key={quick.id}
              type="button"
              onClick={() => applyQuickRange(quick.id)}
              className={`rounded-md border px-2.5 py-1.5 text-[11px] transition-colors ${
                rangeId === quick.id
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {quick.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-end gap-2">
          <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            From
            <Input
              type="date"
              value={range.from}
              onChange={(event) => {
                setRangeId('custom')
                setRange((prev) => ({ ...prev, from: event.target.value }))
              }}
              className="mt-1 h-8 w-[140px] text-xs"
            />
          </label>
          <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            To
            <Input
              type="date"
              value={range.to}
              onChange={(event) => {
                setRangeId('custom')
                setRange((prev) => ({ ...prev, to: event.target.value }))
              }}
              className="mt-1 h-8 w-[140px] text-xs"
            />
          </label>
        </div>
      </div>

      {dashboard.isError ? (
        <Card><ErrorState onRetry={() => dashboard.refetch()} /></Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Revenue" value={money(summary?.totalRevenue || 0)} icon={TrendingUp} trend={revenueSeries.slice(-6).map((row) => row.revenue)} />
          <StatCard label="Occupancy" value={summary?.occupancyRate ?? 0} unit="%" hint={`${summary?.occupiedRooms ?? 0}/${summary?.totalRooms ?? 0} rooms`} accent="#38BDF8" />
          <StatCard label="Bookings" value={summary?.totalBookings ?? 0} hint={`${summary?.activeBookings ?? 0} active`} accent="#10B981" />
          <StatCard
            label="Guest rating"
            value={summary?.averageRating ? Number(summary.averageRating).toFixed(1) : '—'}
            unit="/ 5"
            hint={`${summary?.totalFeedback ?? 0} responses`}
            accent="#F43F5E"
          />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Revenue" subtitle="Paid and part-paid invoices in the selected range." />
          <div className="h-[260px] px-2 pb-4 pt-5">
            {revenue.isLoading ? (
              <Skeleton className="mx-4 h-[220px]" />
            ) : revenueSeries.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 text-center">
                <TrendingUp size={18} className="text-[#3A4A69]" />
                <p className="text-xs text-[#B7C3D6]">No revenue in this range</p>
                <p className="max-w-[280px] text-[10px] leading-4 text-[#5E6E8C]">
                  Try “All time”, or check a guest out to generate the first invoice.
                </p>
              </div>
            ) : revenueSeries.length < 3 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={{ stroke: '#1E2A41' }} tickLine={false} dy={6} />
                  <YAxis tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={false} tickLine={false} width={54} tickFormatter={(value) => compactMoney(value)} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revFill2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={{ stroke: '#1E2A41' }} tickLine={false} dy={6} />
                  <YAxis tick={{ fill: '#7F90AC', fontSize: 10 }} axisLine={false} tickLine={false} width={54} tickFormatter={(value) => compactMoney(value)} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#2A3A57', strokeDasharray: '3 3' }} />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#F59E0B" strokeWidth={1.8} fill="url(#revFill2)" activeDot={{ r: 3.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Revenue by service" subtitle="Charge lines across all invoices." />
          <div className="h-[190px] px-2 pt-4">
            {serviceData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
                <p className="text-xs text-[var(--text-soft)]">No charge lines yet</p>
                <p className="text-[10px] leading-4 text-[var(--muted)]">Service charges and room lines appear here once invoices exist.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceData} layout="vertical" margin={{ top: 0, right: 16, left: 6, bottom: 0 }}>
                  <CartesianGrid stroke="#1B2740" strokeDasharray="3 4" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#7F90AC', fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#93A3BF', fontSize: 9 }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#10B981" radius={[0, 3, 3, 0]} maxBarSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="space-y-1.5 px-5 pb-4 pt-2">
            {serviceData.map((row) => (
              <div key={row.name} className="flex justify-between text-[11px]">
                <span className="capitalize text-[var(--muted)]">{row.name}</span>
                <span className="tabular text-[var(--text-soft)]">{money(row.revenue)} · {row.items} lines</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Occupancy by room type" subtitle="Sold rooms against inventory, plus booking volume." />
          <div className="space-y-3 p-5">
            {(occupancy.data?.report || []).map((row) => (
              <div key={row.type}>
                <div className="flex items-baseline justify-between text-[11px]">
                  <span className="text-[var(--text)]">{ROOM_TYPES[row.type]?.label || row.type}</span>
                  <span className="text-[var(--muted)]">
                    <span className="tabular text-[var(--text-soft)]">{row.occupancyRate}%</span> · {row.occupiedRooms}/{row.totalRooms} rooms · {row.bookings} bookings
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, row.occupancyRate))}%` }}
                  />
                </div>
              </div>
            ))}
            {(occupancy.data?.report || []).length === 0 && (
              <p className="text-xs text-[var(--muted)]">No active rooms to report on.</p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Demand forecast" subtitle={forecast.data?.method} />
          <div className="p-5 pt-3">
            <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Next month</p>
            <p className="mt-1 font-display text-2xl font-semibold text-[var(--text)] tabular">
              {forecast.data?.forecast?.expectedBookings ?? '—'}
              <span className="ml-1 text-xs font-normal text-[var(--muted)]">bookings</span>
            </p>
            <p className="mt-1 text-[10px] text-[var(--muted)]">
              {forecast.data?.forecast?.month} · {forecast.data?.forecast?.confidence}
            </p>

            <div className="mt-4 space-y-1.5">
              {(forecast.data?.history || []).slice(-5).map((row) => (
                <div key={row.month} className="flex items-center gap-2 text-[10px]">
                  <span className="w-14 text-[var(--muted)]">{row.month}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
                    <div
                      className="h-full rounded-full bg-mint"
                      style={{ width: `${Math.min(100, (row.bookings / Math.max(...(forecast.data?.history || [{ bookings: 1 }]).map((item) => item.bookings), 1)) * 100)}%` }}
                    />
                  </div>
                  <span className="w-6 text-right tabular text-[var(--text-soft)]">{row.bookings}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] leading-4 text-[var(--muted)]">
              A moving average with a linear trend — useful for staffing, not for promises.
            </p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Rate suggestions" subtitle="Derived from live occupancy per room type. A nudge, not a rule." />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-y border-[var(--border-soft)] bg-[var(--surface-2)] text-2xs uppercase tracking-[0.06em] text-[var(--muted)]">
                <th className="px-5 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Rooms</th>
                <th className="px-3 py-2 text-right font-medium">Average rate</th>
                <th className="px-3 py-2 text-right font-medium">Occupancy</th>
                <th className="px-3 py-2 text-right font-medium">Suggested</th>
                <th className="px-5 py-2 text-right font-medium">Move</th>
              </tr>
            </thead>
            <tbody>
              {pricingRows.map((row) => (
                <tr key={row.type} className="border-b border-[var(--border-soft)] last:border-0">
                  <td className="px-5 py-2.5 text-[12px] text-[var(--text)]">{ROOM_TYPES[row.type]?.label || row.type}</td>
                  <td className="px-3 py-2.5 text-[11px] text-[var(--muted)] tabular">{row.rooms}</td>
                  <td className="px-3 py-2.5 text-right text-[11px] text-[var(--text-soft)] tabular">{money(row.averagePrice)}</td>
                  <td className="px-3 py-2.5 text-right text-[11px] text-[var(--text-soft)] tabular">{row.occupancyRate}%</td>
                  <td className="px-3 py-2.5 text-right text-[11px] text-[var(--text)] tabular">{money(row.suggestedPrice)}</td>
                  <td className="px-5 py-2.5 text-right">
                    <Badge tone={row.recommendation === 'increase' ? 'success' : row.recommendation === 'decrease' ? 'warning' : 'neutral'}>
                      {row.recommendation}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Custom report"
          subtitle="Pick a metric and a grouping. The API aggregates; the table is just the shape."
          action={
            <div className="flex items-center gap-2">
              <Select value={metric} onChange={(event) => setMetric(event.target.value)} className="h-8 w-[120px] text-xs" aria-label="Metric">
                <option value="bookings">Bookings</option>
                <option value="revenue">Revenue</option>
                <option value="feedback">Feedback</option>
              </Select>
              <Select value={groupBy} onChange={(event) => setGroupBy(event.target.value)} className="h-8 w-[110px] text-xs" aria-label="Group by">
                <option value="month">By month</option>
                <option value="status">By status</option>
              </Select>
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left">
            <thead>
              <tr className="border-y border-[var(--border-soft)] bg-[var(--surface-2)] text-2xs uppercase tracking-[0.06em] text-[var(--muted)]">
                <th className="px-5 py-2 font-medium">{groupBy === 'month' ? 'Month' : 'Status'}</th>
                <th className="px-3 py-2 text-right font-medium">Value</th>
                <th className="px-5 py-2 text-right font-medium">Records</th>
              </tr>
            </thead>
            <tbody>
              {custom.isLoading && (
                <tr><td colSpan={3} className="px-5 py-4"><Skeleton className="h-3 w-full" /></td></tr>
              )}
              {!custom.isLoading && customRows.length === 0 && (
                <tr><td colSpan={3} className="px-5 py-6 text-center text-xs text-[var(--muted)]">No data for that combination.</td></tr>
              )}
              {customRows.map((row) => (
                <tr key={row.group} className="border-b border-[var(--border-soft)] last:border-0">
                  <td className="px-5 py-2.5 text-[12px] text-[var(--text)]">{row.group}</td>
                  <td className="px-3 py-2.5 text-right text-[11px] text-[var(--text-soft)] tabular">
                    {metric === 'revenue' ? money(row.value) : row.value}
                  </td>
                  <td className="px-5 py-2.5 text-right text-[11px] text-[var(--muted)] tabular">{row.count ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
