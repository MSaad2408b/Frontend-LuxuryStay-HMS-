import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Eye, Plus, Receipt, Trash2 } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { DataTable } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { bookingsApi, invoicesApi } from '../../api/endpoints'
import { CHARGE_TYPES, INVOICE_STATUS } from '../../utils/constants'
import { formatDate, money } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const emptyCharge = { description: '', amount: '', type: 'other' }

function CreateInvoiceModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [bookingId, setBookingId] = useState('')
  const [tax, setTax] = useState('')
  const [discount, setDiscount] = useState('')
  const [notes, setNotes] = useState('')
  const [charges, setCharges] = useState([{ ...emptyCharge }])
  const [error, setError] = useState('')

  const bookingsQuery = useQuery({
    queryKey: ['bookings', 'invoicing'],
    queryFn: () => bookingsApi.list(),
    enabled: open,
  })

  const eligible = (bookingsQuery.data?.bookings || []).filter((booking) => !booking.invoice)
  const selected = eligible.find((booking) => booking._id === bookingId)

  useEffect(() => {
    if (!open) {
      setBookingId('')
      setTax('')
      setDiscount('')
      setNotes('')
      setCharges([{ ...emptyCharge }])
      setError('')
    }
  }, [open])

  const mutation = useMutation({
    mutationFn: (payload) => invoicesApi.create(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success(`Invoice ${data.invoice.invoiceNumber} raised`)
      onClose()
      navigate(`/admin/invoices/${data.invoice._id}`)
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not raise that invoice.')),
  })

  const submit = () => {
    setError('')
    if (!bookingId) return setError('Choose the booking this invoice belongs to.')
    const cleaned = charges.filter((charge) => charge.description.trim() && charge.amount !== '')
    if (charges.some((charge) => (charge.description.trim() && charge.amount === '') || (!charge.description.trim() && charge.amount !== ''))) {
      return setError('Each extra charge needs both a description and an amount.')
    }
    mutation.mutate({
      booking: bookingId,
      charges: cleaned.map((charge) => ({
        description: charge.description.trim(),
        amount: Number(charge.amount),
        type: charge.type,
      })),
      tax: tax === '' ? undefined : Number(tax),
      discount: discount === '' ? 0 : Number(discount),
      notes,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Raise an invoice"
      description="Room charges are added automatically from the booking. Tax defaults to the configured rate."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" onClick={submit} loading={mutation.isPending}>Create invoice</Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

        <Field label="Booking" htmlFor="invoice-booking" hint="Only bookings without an invoice are listed." required>
          <Select id="invoice-booking" value={bookingId} onChange={(event) => setBookingId(event.target.value)}>
            <option value="">Choose a booking…</option>
            {eligible.map((booking) => (
              <option key={booking._id} value={booking._id}>
                {booking.confirmationCode} · {booking.guest?.name} · {money(booking.totalAmount)}
              </option>
            ))}
          </Select>
        </Field>

        {selected && (
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[11px] text-[var(--text-soft)]">
            Room {selected.room?.roomNumber} · {formatDate(selected.checkInDate)} → {formatDate(selected.checkOutDate)} · room
            charge {money(selected.totalAmount)} will be added automatically.
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--text-soft)]">Extra charges</p>
            <button
              type="button"
              onClick={() => setCharges((prev) => [...prev, { ...emptyCharge }])}
              className="inline-flex items-center gap-1 text-2xs text-accent hover:underline"
            >
              <Plus size={11} /> Add line
            </button>
          </div>
          <div className="space-y-2">
            {charges.map((charge, index) => (
              <div key={index} className="grid grid-cols-[1fr_90px_100px_28px] gap-2">
                <Input
                  placeholder="Minibar, airport transfer…"
                  value={charge.description}
                  onChange={(event) =>
                    setCharges((prev) => prev.map((row, i) => (i === index ? { ...row, description: event.target.value } : row)))
                  }
                  className="h-9 text-xs"
                  aria-label={`Charge ${index + 1} description`}
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0.00"
                  value={charge.amount}
                  onChange={(event) =>
                    setCharges((prev) => prev.map((row, i) => (i === index ? { ...row, amount: event.target.value } : row)))
                  }
                  className="h-9 text-xs"
                  aria-label={`Charge ${index + 1} amount`}
                />
                <Select
                  value={charge.type}
                  onChange={(event) =>
                    setCharges((prev) => prev.map((row, i) => (i === index ? { ...row, type: event.target.value } : row)))
                  }
                  className="h-9 text-xs"
                  aria-label={`Charge ${index + 1} type`}
                >
                  {Object.entries(CHARGE_TYPES).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </Select>
                <button
                  type="button"
                  onClick={() => setCharges((prev) => (prev.length === 1 ? [{ ...emptyCharge }] : prev.filter((_, i) => i !== index)))}
                  aria-label="Remove charge"
                  className="flex h-9 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-red-400"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tax override" htmlFor="invoice-tax" hint="Leave blank to use the hotel tax rate.">
            <Input id="invoice-tax" type="number" min={0} step="0.01" placeholder="Automatic" value={tax} onChange={(event) => setTax(event.target.value)} />
          </Field>
          <Field label="Discount" htmlFor="invoice-discount" hint="Subtracted after tax.">
            <Input id="invoice-discount" type="number" min={0} step="0.01" placeholder="0.00" value={discount} onChange={(event) => setDiscount(event.target.value)} />
          </Field>
        </div>

        <Field label="Notes" htmlFor="invoice-notes" hint="Printed at the bottom of the invoice.">
          <Textarea id="invoice-notes" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Thank you for staying with us." />
        </Field>
      </div>
    </Modal>
  )
}

export default function AdminInvoices() {
  useDocumentTitle('Invoices')
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState('all')
  const [creating, setCreating] = useState(params.get('new') === '1')

  useEffect(() => {
    if (params.get('new') === '1') {
      setCreating(true)
      params.delete('new')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', statusFilter],
    queryFn: () => invoicesApi.list(statusFilter === 'all' ? {} : { paymentStatus: statusFilter }),
  })

  const invoices = data?.invoices || []
  const outstanding = invoices
    .filter((invoice) => invoice.paymentStatus !== 'paid' && invoice.paymentStatus !== 'refunded')
    .reduce((sum, invoice) => sum + Number(invoice.totalAmount || 0), 0)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Invoices"
        description="Billing for every stay. Checkout raises one automatically; this screen is for everything else."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} />
            Raise invoice
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Outstanding</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--text)] tabular">{money(outstanding)}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Invoices listed</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--text)] tabular">{invoices.length}</p>
        </div>
      </div>

      <DataTable
        rows={invoices}
        loading={isLoading}
        searchKeys={['invoiceNumber']}
        searchPlaceholder="Search invoice number…"
        onRowClick={(row) => navigate(`/admin/invoices/${row._id}`)}
        toolbar={
          <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 w-[150px] text-xs" aria-label="Filter by payment status">
            <option value="all">All statuses</option>
            {Object.entries(INVOICE_STATUS).map(([value, meta]) => (
              <option key={value} value={value}>{meta.label}</option>
            ))}
          </Select>
        }
        columns={[
          {
            key: 'invoiceNumber',
            header: 'Invoice',
            sortable: true,
            render: (row) => (
              <div>
                <p className="font-mono text-[11px] text-[var(--text)]">{row.invoiceNumber}</p>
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
            render: (row) => (
              <span className="font-mono text-[11px] text-[var(--text-soft)]">{row.booking?.room?.roomNumber || '—'}</span>
            ),
          },
          {
            key: 'charges',
            header: 'Lines',
            align: 'center',
            headerClassName: 'hidden lg:table-cell',
            cellClassName: 'hidden lg:table-cell',
            render: (row) => <span className="tabular text-[11px]">{row.charges?.length || 0}</span>,
          },
          {
            key: 'totalAmount',
            header: 'Total',
            sortable: true,
            align: 'right',
            render: (row) => <span className="tabular text-[12px] text-[var(--text)]">{money(row.totalAmount, { decimals: 2 })}</span>,
          },
          {
            key: 'paymentStatus',
            header: 'Payment',
            sortable: true,
            render: (row) => <StatusBadge map={INVOICE_STATUS} value={row.paymentStatus} />,
          },
          {
            key: 'actions',
            header: '',
            align: 'right',
            render: (row) => (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  navigate(`/admin/invoices/${row._id}`)
                }}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] px-2 text-[10px] text-[var(--text-soft)] hover:bg-[var(--surface-3)]"
              >
                <Eye size={12} /> Open
              </button>
            ),
          },
        ]}
        empty={
          <div className="px-6 py-12 text-center">
            <Receipt className="mx-auto text-[var(--muted)]" size={22} />
            <p className="mt-2 font-display text-sm font-semibold text-[var(--text)]">No invoices here yet</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Check out a guest, or raise one manually.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setCreating(true)}>Raise invoice</Button>
          </div>
        }
      />

      <CreateInvoiceModal open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}
