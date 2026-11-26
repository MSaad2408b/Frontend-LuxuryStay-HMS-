import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { CreditCard, Mail, Plus, Printer, Receipt } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Card, CardHeader } from '../../components/ui/Card'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select } from '../../components/ui/Input'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { invoicesApi } from '../../api/endpoints'
import { CHARGE_TYPES, INVOICE_STATUS, PAYMENT_METHODS } from '../../utils/constants'
import { formatDate, formatDateTime, money, openHtmlDocument } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

export default function AdminInvoiceDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [payOpen, setPayOpen] = useState(false)
  const [chargeOpen, setChargeOpen] = useState(false)
  const [method, setMethod] = useState('card')
  const [status, setStatus] = useState('paid')
  const [charge, setCharge] = useState({ description: '', amount: '', type: 'other' })
  const [chargeError, setChargeError] = useState('')
  const [printing, setPrinting] = useState(false)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoicesApi.get(id),
  })

  const invoice = data?.invoice
  useDocumentTitle(invoice ? `Invoice ${invoice.invoiceNumber}` : 'Invoice')

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['invoice', id] })
    queryClient.invalidateQueries({ queryKey: ['invoices'] })
    queryClient.invalidateQueries({ queryKey: ['bookings'] })
  }

  const paymentMutation = useMutation({
    mutationFn: () => invoicesApi.setPayment(id, { paymentMethod: method, paymentStatus: status }),
    onSuccess: () => {
      invalidate()
      toast.success('Payment recorded')
      setPayOpen(false)
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not record the payment')),
  })

  const chargeMutation = useMutation({
    mutationFn: () =>
      invoicesApi.addCharge(id, {
        description: charge.description.trim(),
        amount: Number(charge.amount),
        type: charge.type,
      }),
    onSuccess: () => {
      invalidate()
      toast.success('Charge added to the invoice')
      setChargeOpen(false)
      setCharge({ description: '', amount: '', type: 'other' })
    },
    onError: (error) => setChargeError(getErrorMessage(error, 'Could not add that charge')),
  })

  const emailMutation = useMutation({
    mutationFn: () => invoicesApi.sendEmail(id),
    onSuccess: (result) => {
      if (result.delivery?.delivered) toast.success('Invoice emailed to the guest')
      else toast.warning(result.message || 'Mail is not configured on this server')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not send the invoice')),
  })

  const onPrint = async () => {
    setPrinting(true)
    const preview = window.open('', '_blank')
    try {
      const html = await invoicesApi.print(id)
      if (preview) {
        preview.document.open()
        preview.document.write(html)
        preview.document.close()
      } else {
        openHtmlDocument(html)
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not prepare the printable invoice'))
    } finally {
      setPrinting(false)
    }
  }

  if (isLoading) return <PageSkeleton />
  if (isError || !invoice) {
    return (
      <Card>
        <ErrorState title="Invoice not found" description="The link may be stale, or the invoice was removed." onRetry={() => refetch()} />
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        backTo="/admin/invoices"
        backLabel="All invoices"
        eyebrow={`Invoice ${invoice.invoiceNumber}`}
        title={invoice.guest?.name || 'Guest invoice'}
        description={`Issued ${formatDateTime(invoice.createdAt)} · Room ${invoice.booking?.room?.roomNumber || '—'}`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={onPrint} loading={printing}>
              <Printer size={13} /> Print
            </Button>
            <Button variant="secondary" size="sm" onClick={() => emailMutation.mutate()} loading={emailMutation.isPending}>
              <Mail size={13} /> Email
            </Button>
            <Button variant="accent" size="sm" onClick={() => setPayOpen(true)}>
              <CreditCard size={13} /> Record payment
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] px-6 py-5">
            <div>
              <p className="font-display text-base font-semibold text-[var(--text)]">LuxuryStay</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Hotel &amp; Residences</p>
              <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">
                14 Harbour Walk, Riverside District
                <br />
                +1 (415) 555-0134 · stay@luxurystay.example
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xs uppercase tracking-[0.12em] text-[var(--muted)]">Invoice</p>
              <p className="mt-0.5 font-mono text-sm text-[var(--text)]">{invoice.invoiceNumber}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">{formatDate(invoice.createdAt)}</p>
              <div className="mt-2 flex justify-end">
                <StatusBadge map={INVOICE_STATUS} value={invoice.paymentStatus} />
              </div>
            </div>
          </div>

          <div className="grid gap-4 px-6 py-4 sm:grid-cols-2">
            <div>
              <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Billed to</p>
              <p className="mt-1 text-sm text-[var(--text)]">{invoice.guest?.name}</p>
              <p className="text-[11px] text-[var(--muted)]">{invoice.guest?.email}</p>
              <p className="text-[11px] text-[var(--muted)]">{invoice.guest?.contact}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Stay</p>
              <p className="mt-1 text-sm text-[var(--text)]">
                Room {invoice.booking?.room?.roomNumber} · {invoice.booking?.room?.type}
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                {formatDate(invoice.booking?.checkInDate)} → {formatDate(invoice.booking?.checkOutDate)}
              </p>
              <p className="text-[11px] text-[var(--muted)]">Booking {invoice.booking?.confirmationCode}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[var(--border-soft)] bg-[var(--surface-2)]">
                  <th className="px-6 py-2 text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Description</th>
                  <th className="px-3 py-2 text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Type</th>
                  <th className="px-6 py-2 text-right text-2xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Amount</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.charges || []).map((line, index) => (
                  <tr key={`${line.description}-${index}`} className="border-b border-[var(--border-soft)] last:border-0">
                    <td className="px-6 py-2.5 text-[12px] text-[var(--text-soft)]">{line.description}</td>
                    <td className="px-3 py-2.5">
                      <Badge tone="neutral">{CHARGE_TYPES[line.type] || line.type}</Badge>
                    </td>
                    <td className="px-6 py-2.5 text-right text-[12px] text-[var(--text)] tabular">{money(line.amount, { decimals: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto w-full max-w-[280px] space-y-1.5 px-6 py-5 text-[12px]">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Subtotal</span>
              <span className="tabular">{money(invoice.subtotal, { decimals: 2 })}</span>
            </div>
            <div className="flex justify-between text-[var(--muted)]">
              <span>Tax</span>
              <span className="tabular">{money(invoice.tax, { decimals: 2 })}</span>
            </div>
            <div className="flex justify-between text-[var(--muted)]">
              <span>Discount</span>
              <span className="tabular">{Number(invoice.discount) > 0 ? `−${money(invoice.discount, { decimals: 2 })}` : money(0, { decimals: 2 })}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-[var(--border)] pt-2 font-display text-sm font-semibold text-[var(--text)]">
              <span>Total</span>
              <span className="tabular">{money(invoice.totalAmount, { decimals: 2 })}</span>
            </div>
          </div>

          {invoice.notes && (
            <div className="border-t border-[var(--border-soft)] px-6 py-3">
              <p className="text-2xs uppercase tracking-[0.1em] text-[var(--muted)]">Notes</p>
              <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">{invoice.notes}</p>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Payment" action={<StatusBadge map={INVOICE_STATUS} value={invoice.paymentStatus} />} />
            <div className="space-y-3 p-5 pt-3">
              <dl className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Method</dt>
                  <dd className="text-[var(--text-soft)]">{PAYMENT_METHODS[invoice.paymentMethod] || 'Not recorded'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Paid at</dt>
                  <dd className="text-[var(--text-soft)]">{invoice.paidAt ? formatDateTime(invoice.paidAt) : '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Outstanding</dt>
                  <dd className="tabular text-[var(--text)]">
                    {money(
                      ['paid', 'refunded'].includes(invoice.paymentStatus) ? 0 : invoice.totalAmount,
                      { decimals: 2 }
                    )}
                  </dd>
                </div>
              </dl>
              <Button variant="outline" size="sm" className="w-full" onClick={() => setPayOpen(true)}>
                <CreditCard size={13} /> Update payment
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Add a charge" subtitle="Minibar, transfer, late check-out…" />
            <div className="p-5 pt-3">
              <Button variant="secondary" size="sm" className="w-full" onClick={() => setChargeOpen(true)}>
                <Plus size={13} /> Add line item
              </Button>
              <p className="mt-2 text-[10px] leading-4 text-[var(--muted)]">
                Totals recalculate on the server. Tax stays as it was when the invoice was raised.
              </p>
            </div>
          </Card>

          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <p className="flex items-start gap-2 text-[11px] leading-5 text-[var(--muted)]">
              <Receipt size={13} className="mt-0.5 shrink-0" />
              Printing opens the server-rendered invoice with the browser print dialog.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        size="sm"
        title="Record a payment"
        description="This also updates the payment status on the related booking."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPayOpen(false)}>Cancel</Button>
            <Button variant="accent" onClick={() => paymentMutation.mutate()} loading={paymentMutation.isPending}>Save payment</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Method" htmlFor="pay-method" required>
            <Select id="pay-method" value={method} onChange={(event) => setMethod(event.target.value)}>
              {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status" htmlFor="pay-status" required>
            <Select id="pay-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              {Object.entries(INVOICE_STATUS).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
        </div>
      </Modal>

      <Modal
        open={chargeOpen}
        onClose={() => setChargeOpen(false)}
        size="sm"
        title="Add a charge"
        footer={
          <>
            <Button variant="ghost" onClick={() => setChargeOpen(false)}>Cancel</Button>
            <Button
              variant="accent"
              loading={chargeMutation.isPending}
              onClick={() => {
                setChargeError('')
                if (!charge.description.trim() || charge.amount === '') {
                  setChargeError('A description and an amount are required.')
                  return
                }
                chargeMutation.mutate()
              }}
            >
              Add charge
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {chargeError && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{chargeError}</p>}
          <Field label="Description" htmlFor="charge-description" required>
            <Input id="charge-description" placeholder="Minibar — two sodas" value={charge.description} onChange={(event) => setCharge((prev) => ({ ...prev, description: event.target.value }))} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount" htmlFor="charge-amount" required>
              <Input id="charge-amount" type="number" min={0} step="0.01" placeholder="0.00" value={charge.amount} onChange={(event) => setCharge((prev) => ({ ...prev, amount: event.target.value }))} />
            </Field>
            <Field label="Type" htmlFor="charge-type" required>
              <Select id="charge-type" value={charge.type} onChange={(event) => setCharge((prev) => ({ ...prev, type: event.target.value }))}>
                {Object.entries(CHARGE_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  )
}
