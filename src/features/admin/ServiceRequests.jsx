import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ConciergeBell, MoreHorizontal, Pencil } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { DataTable } from '../../components/ui/DataTable'
import { Dropdown } from '../../components/ui/Dropdown'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { serviceApi } from '../../api/endpoints'
import { SERVICE_STATUS, SERVICE_TYPES } from '../../utils/constants'
import { formatDateTime, money, relativeTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

function UpdateRequestModal({ request, onClose }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState(request?.status || 'pending')
  const [cost, setCost] = useState(request?.cost ?? 0)
  const [notes, setNotes] = useState(request?.notes || '')

  const mutation = useMutation({
    mutationFn: () => serviceApi.update(request._id, { status, cost: Number(cost) || 0, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-requests'] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      toast.success(
        status === 'completed'
          ? 'Request completed — charged to the invoice if one exists'
          : 'Request updated'
      )
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update the request')),
  })

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title={SERVICE_TYPES[request?.serviceType]?.label || 'Service request'}
      description={request?.guest?.name}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" onClick={() => mutation.mutate()} loading={mutation.isPending}>Save update</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-md bg-[var(--surface-2)] px-3 py-2.5 text-[11px] leading-5 text-[var(--text-soft)]">
          <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">Request</p>
          {request?.details}
          <p className="mt-1 text-[10px] text-[var(--muted)]">
            Raised {request ? relativeTime(request.createdAt) : ''}
            {request?.requestedFor ? ` · for ${formatDateTime(request.requestedFor)}` : ''}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status" htmlFor="svc-status" required>
            <Select id="svc-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              {Object.entries(SERVICE_STATUS).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Cost to bill" htmlFor="svc-cost" hint="Added to the booking invoice on completion.">
            <Input id="svc-cost" type="number" min={0} step="0.01" value={cost} onChange={(event) => setCost(event.target.value)} />
          </Field>
        </div>

        <Field label="Internal notes" htmlFor="svc-notes">
          <Textarea id="svc-notes" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Delivered at 20:15 by the night porter." />
        </Field>
      </div>
    </Modal>
  )
}

export default function AdminServiceRequests() {
  useDocumentTitle('Service requests')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [editing, setEditing] = useState(null)

  const params = {
    status: statusFilter === 'all' ? undefined : statusFilter,
    serviceType: typeFilter === 'all' ? undefined : typeFilter,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['service-requests', params],
    queryFn: () => serviceApi.list(params),
  })

  const requests = data?.requests || []
  const open = requests.filter((request) => ['pending', 'in_progress'].includes(request.status))
  const billable = open.reduce((sum, request) => sum + Number(request.cost || 0), 0)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Service requests"
        description="Room service, wake-up calls, cars and laundry. Completed requests can be billed to the stay."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Open now</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--text)] tabular">{open.length}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Pending cost</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--text)] tabular">{money(billable)}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">In view</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--text)] tabular">{requests.length}</p>
        </div>
      </div>

      <DataTable
        rows={requests}
        loading={isLoading}
        searchKeys={['details']}
        searchPlaceholder="Search the request…"
        onRowClick={(row) => setEditing(row)}
        toolbar={
          <>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 w-[140px] text-xs" aria-label="Filter by status">
              <option value="all">Any status</option>
              {Object.entries(SERVICE_STATUS).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
            <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-8 w-[150px] text-xs" aria-label="Filter by type">
              <option value="all">All types</option>
              {Object.entries(SERVICE_TYPES).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </>
        }
        columns={[
          {
            key: 'serviceType',
            header: 'Type',
            sortable: true,
            render: (row) => (
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--surface-3)] text-[var(--muted)]">
                  <ConciergeBell size={13} />
                </span>
                <span className="text-[12px] text-[var(--text)]">{SERVICE_TYPES[row.serviceType]?.label || row.serviceType}</span>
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
                <p className="truncate text-[10px] text-[var(--muted)]">{row.guest?.contact}</p>
              </div>
            ),
          },
          {
            key: 'details',
            header: 'Details',
            render: (row) => <p className="max-w-[260px] truncate text-[11px] text-[var(--text-soft)]">{row.details}</p>,
          },
          {
            key: 'requestedFor',
            header: 'For',
            sortable: true,
            render: (row) => (
              <span className="whitespace-nowrap text-[11px] text-[var(--muted)]">
                {row.requestedFor ? formatDateTime(row.requestedFor) : 'As soon as possible'}
              </span>
            ),
          },
          {
            key: 'cost',
            header: 'Cost',
            align: 'right',
            sortable: true,
            render: (row) => (
              <span className="tabular text-[12px]">
                {money(row.cost || 0)}
                {row.billed && <Badge tone="success" className="ml-1.5">Billed</Badge>}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (row) => <StatusBadge map={SERVICE_STATUS} value={row.status} />,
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
                  { label: 'Update request', icon: Pencil, onClick: () => setEditing(row) },
                  {
                    label: 'Mark completed',
                    disabled: row.status === 'completed',
                    onClick: () => setEditing({ ...row, status: 'completed' }),
                  },
                ]}
              />
            ),
          },
        ]}
        empty={
          <EmptyState
            art="chat"
            title="No service requests"
            description="When a guest asks for a wake-up call or a car, it appears here in real time."
          />
        }
      />

      {editing && <UpdateRequestModal request={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
