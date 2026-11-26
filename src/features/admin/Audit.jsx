import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, ScrollText } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Input, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { EmptyState } from '../../components/ui/EmptyState'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { auditApi } from '../../api/endpoints'
import { formatDateTime } from '../../utils/format'
import { ROLE_LABEL } from '../../utils/constants'

const RESOURCES = ['User', 'Room', 'Booking', 'Invoice', 'HousekeepingTask', 'MaintenanceRequest', 'ServiceRequest', 'SystemSetting', 'Notification', 'System']

const ACTION_TONE = (action = '') => {
  if (action.includes('DELETE') || action.includes('DEACTIVATE') || action.includes('CANCEL')) return 'danger'
  if (action.includes('CREATE') || action.includes('REGISTER')) return 'success'
  if (action.includes('UPDATE') || action.includes('CHANGE')) return 'warning'
  if (action.includes('LOGIN') || action.includes('REFRESH')) return 'info'
  return 'neutral'
}

export default function AdminAudit() {
  useDocumentTitle('Audit log')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState('')
  const [resource, setResource] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [detail, setDetail] = useState(null)

  const params = {
    page,
    limit: 25,
    action: action || undefined,
    resource: resource || undefined,
    from: from || undefined,
    to: to || undefined,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['audit', params],
    queryFn: () => auditApi.list(params),
  })

  const logs = data?.logs || []
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0, limit: 25 }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insight"
        title="Audit log"
        description="Every write, login and permission change. Read-only, paginated on the server."
        actions={<Badge tone="neutral">{pagination.total} entries</Badge>}
      />

      <div className="flex flex-wrap items-end gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-3">
        <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
          Action contains
          <Input
            value={action}
            onChange={(event) => {
              setAction(event.target.value)
              setPage(1)
            }}
            placeholder="e.g. UPDATE_BOOKING"
            className="mt-1 h-8 w-[180px] font-mono text-[11px]"
          />
        </label>
        <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
          Resource
          <Select
            value={resource}
            onChange={(event) => {
              setResource(event.target.value)
              setPage(1)
            }}
            className="mt-1 h-8 w-[170px] text-xs"
          >
            <option value="">Any resource</option>
            {RESOURCES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </Select>
        </label>
        <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
          From
          <Input type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1) }} className="mt-1 h-8 w-[140px] text-xs" />
        </label>
        <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
          To
          <Input type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1) }} className="mt-1 h-8 w-[140px] text-xs" />
        </label>
        {(action || resource || from || to) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => {
              setAction('')
              setResource('')
              setFrom('')
              setTo('')
              setPage(1)
            }}
          >
            Clear
          </Button>
        )}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={10} cols={5} />
        ) : logs.length === 0 ? (
          <EmptyState art="search" title="No audit entries" description="Nothing matches those filters. Try a wider date range." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-[var(--border-soft)] bg-[var(--surface-2)] text-2xs uppercase tracking-[0.06em] text-[var(--muted)]">
                  <th className="px-4 py-2.5 font-medium">When</th>
                  <th className="px-4 py-2.5 font-medium">Actor</th>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                  <th className="px-4 py-2.5 font-medium">Resource</th>
                  <th className="hidden px-4 py-2.5 font-medium lg:table-cell">IP</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-b border-[var(--border-soft)] last:border-0 hover:bg-[var(--surface-2)]">
                    <td className="whitespace-nowrap px-4 py-2.5 text-[11px] text-[var(--muted)]">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="text-[11px] text-[var(--text)]">{log.user?.name || 'System'}</p>
                      <p className="text-[10px] text-[var(--muted)]">{ROLE_LABEL[log.user?.role] || log.user?.role || '—'}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={ACTION_TONE(log.action)}>{log.action}</Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="text-[11px] text-[var(--text-soft)]">{log.resource}</p>
                      {log.resourceId && <p className="font-mono text-[10px] text-[var(--muted)]">{String(log.resourceId).slice(-8)}</p>}
                    </td>
                    <td className="hidden px-4 py-2.5 font-mono text-[10px] text-[var(--muted)] lg:table-cell">{log.ipAddress || '—'}</td>
                    <td className="px-4 py-2.5 text-right">
                      {log.details && Object.keys(log.details).length > 0 && (
                        <button type="button" onClick={() => setDetail(log)} className="text-2xs text-accent hover:underline">
                          Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-2xs text-[var(--muted)]">
            Page {pagination.page} of {pagination.pages} · {pagination.total} entries · newest first
          </p>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" className="h-7 px-2" disabled={pagination.page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
              <ChevronLeft size={13} /> Previous
            </Button>
            <Button variant="outline" size="sm" className="h-7 px-2" disabled={pagination.page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>
              Next <ChevronRight size={13} />
            </Button>
          </div>
        </div>
      </Card>

      <p className="flex items-center gap-2 text-[10px] text-[var(--muted)]">
        <ScrollText size={12} /> Audit entries are append-only. PII inside details is stored as submitted.
      </p>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.action || 'Entry'}
        description={detail ? `${detail.resource} · ${formatDateTime(detail.createdAt)}` : ''}
        size="md"
      >
        <pre className="max-h-[320px] overflow-auto rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-3 font-mono text-[11px] leading-5 text-[var(--text-soft)]">
          {JSON.stringify(detail?.details || {}, null, 2)}
        </pre>
      </Modal>
    </div>
  )
}
