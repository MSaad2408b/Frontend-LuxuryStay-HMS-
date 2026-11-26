import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { AlertTriangle, MoreHorizontal, Plus, Wrench } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { DataTable } from '../../components/ui/DataTable'
import { Dropdown } from '../../components/ui/Dropdown'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { maintenanceApi, roomsApi } from '../../api/endpoints'
import { MAINTENANCE_STATUS, PRIORITY } from '../../utils/constants'
import { maintenanceSchema } from '../../utils/validation'
import { relativeTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

function ReportIssueModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const roomsQuery = useQuery({ queryKey: ['rooms', 'all'], queryFn: () => roomsApi.list({ isActive: true }), enabled: open })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: { room: '', issue: '', description: '', priority: 'medium' },
  })

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  const mutation = useMutation({
    mutationFn: maintenanceApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] })
      toast.success('Reported — the manager has been notified')
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not report that issue')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report a maintenance issue"
      description="Managers get an in-app notification immediately."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="maint-form" variant="accent" loading={mutation.isPending}>Report issue</Button>
        </>
      }
    >
      <form id="maint-form" className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <Field label="Room" htmlFor="maint-room" error={errors.room?.message} required>
          <Select id="maint-room" {...register('room')}>
            <option value="">Choose a room…</option>
            {(roomsQuery.data?.rooms || []).map((room) => (
              <option key={room._id} value={room._id}>{room.roomNumber} · {room.type}</option>
            ))}
          </Select>
        </Field>
        <Field label="Issue" htmlFor="maint-issue" error={errors.issue?.message} required>
          <Input id="maint-issue" placeholder="Air conditioning is not cooling" {...register('issue')} />
        </Field>
        <Field label="Details" htmlFor="maint-description" error={errors.description?.message}>
          <Textarea id="maint-description" rows={3} placeholder="When it started, what you tried, anything useful." {...register('description')} />
        </Field>
        <Field label="Priority" htmlFor="maint-priority" error={errors.priority?.message} required>
          <Select id="maint-priority" {...register('priority')}>
            {Object.entries(PRIORITY).map(([value, meta]) => (
              <option key={value} value={value}>{meta.label}</option>
            ))}
          </Select>
        </Field>
      </form>
    </Modal>
  )
}

function UpdateIssueModal({ request, onClose }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState(request?.status || 'pending')
  const [priority, setPriority] = useState(request?.priority || 'medium')
  const [notes, setNotes] = useState(request?.resolutionNotes || '')

  const mutation = useMutation({
    mutationFn: () => maintenanceApi.update(request._id, { status, priority, resolutionNotes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      toast.success('Issue updated')
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update the issue')),
  })

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title={`Room ${request?.room?.roomNumber} · maintenance`}
      description={request?.issue}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" onClick={() => mutation.mutate()} loading={mutation.isPending}>Save update</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-md bg-[var(--surface-2)] px-3 py-2.5 text-[11px] leading-5 text-[var(--text-soft)]">
          <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">Reported by</p>
          {request?.reportedBy?.name || '—'} · {request ? relativeTime(request.createdAt) : ''}
          {request?.description && <p className="mt-1 text-[var(--muted)]">{request.description}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status" htmlFor="maint-status" required>
            <Select id="maint-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              {Object.entries(MAINTENANCE_STATUS).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="maint-priority-edit" required>
            <Select id="maint-priority-edit" value={priority} onChange={(event) => setPriority(event.target.value)}>
              {Object.entries(PRIORITY).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Resolution notes" htmlFor="maint-notes" hint="Saved on the request and included in the reporter email.">
          <Textarea id="maint-notes" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Replaced the compressor…" />
        </Field>
        <p className="text-[10px] leading-4 text-[var(--muted)]">
          Moving to In progress marks the room under maintenance. Resolving releases it when no other open issues remain.
        </p>
      </div>
    </Modal>
  )
}

export default function AdminMaintenance() {
  useDocumentTitle('Maintenance')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [reporting, setReporting] = useState(false)
  const [editing, setEditing] = useState(null)

  const params = {
    status: statusFilter === 'all' ? undefined : statusFilter,
    priority: priorityFilter === 'all' ? undefined : priorityFilter,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['maintenance', params],
    queryFn: () => maintenanceApi.list(params),
  })

  const requests = data?.requests || []
  const urgent = requests.filter((request) => request.priority === 'urgent' && request.status !== 'resolved' && request.status !== 'closed')

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Maintenance"
        description="What is broken, who is on it, and what can go back on sale."
        actions={
          <Button variant="accent" size="sm" onClick={() => setReporting(true)}>
            <Plus size={14} />
            Report issue
          </Button>
        }
      />

      {urgent.length > 0 && (
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-red-500/25 bg-red-500/10 px-4 py-3">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" />
          <div>
            <p className="text-xs font-medium text-red-300">
              {urgent.length} urgent issue{urgent.length === 1 ? '' : 's'} still open
            </p>
            <p className="mt-0.5 text-[11px] text-red-300/70">
              {urgent.map((request) => `Room ${request.room?.roomNumber}`).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <DataTable
        rows={requests}
        loading={isLoading}
        searchKeys={['issue']}
        searchPlaceholder="Search the issue…"
        onRowClick={(row) => setEditing(row)}
        toolbar={
          <>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 w-[140px] text-xs" aria-label="Filter by status">
              <option value="all">Any status</option>
              {Object.entries(MAINTENANCE_STATUS).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
            <Select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="h-8 w-[130px] text-xs" aria-label="Filter by priority">
              <option value="all">Any priority</option>
              {Object.entries(PRIORITY).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </>
        }
        empty={
          <div className="px-6 py-12 text-center">
            <p className="font-display text-sm font-semibold text-[var(--text)]">No issues on the board</p>
            <p className="mt-1 text-xs text-[var(--muted)]">When something breaks, report it here — the manager is notified straight away.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setReporting(true)}>
              <Plus size={13} /> Report an issue
            </Button>
          </div>
        }
        columns={[
          {
            key: 'issue',
            header: 'Issue',
            sortable: true,
            render: (row) => (
              <div className="max-w-[300px]">
                <p className="truncate text-[12px] text-[var(--text)]">{row.issue}</p>
                <p className="truncate text-[10px] text-[var(--muted)]">{row.description || 'No extra detail'}</p>
              </div>
            ),
          },
          {
            key: 'room',
            header: 'Room',
            sortable: true,
            sortValue: (row) => row.room?.roomNumber,
            render: (row) => <span className="font-mono text-[11px]">{row.room?.roomNumber || '—'}</span>,
          },
          {
            key: 'priority',
            header: 'Priority',
            sortable: true,
            render: (row) => <Badge tone={PRIORITY[row.priority]?.tone}>{PRIORITY[row.priority]?.label}</Badge>,
          },
          {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (row) => <StatusBadge map={MAINTENANCE_STATUS} value={row.status} />,
          },
          {
            key: 'reportedBy',
            header: 'Reported by',
            render: (row) => (
              <div>
                <p className="text-[11px] text-[var(--text-soft)]">{row.reportedBy?.name || '—'}</p>
                <p className="text-[10px] text-[var(--muted)]">{relativeTime(row.createdAt)}</p>
              </div>
            ),
          },
          {
            key: 'assignedTo',
            header: 'Owner',
            render: (row) => <span className="text-[11px] text-[var(--muted)]">{row.assignedTo?.name || 'Unassigned'}</span>,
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
                  { label: 'Update issue', icon: Wrench, onClick: () => setEditing(row) },
                  {
                    label: 'Mark resolved',
                    icon: Wrench,
                    disabled: ['resolved', 'closed'].includes(row.status),
                    onClick: () => setEditing({ ...row, status: 'resolved' }),
                  },
                ]}
              />
            ),
          },
        ]}
      />

      <ReportIssueModal open={reporting} onClose={() => setReporting(false)} />
      {editing && <UpdateIssueModal request={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
