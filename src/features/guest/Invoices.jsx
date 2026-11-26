import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ChevronRight, Printer, Receipt } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge, Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { Modal } from '../../components/ui/Modal'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { invoicesApi } from '../../api/endpoints'
import { CHARGE_TYPES, INVOICE_STATUS, ROOM_TYPES } from '../../utils/constants'
import { formatDate, money, openHtmlDocument } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

export default function GuestInvoices() {
  useDocumentTitle('Invoices')
  const [selected, setSelected] = useState(null)
  const [printing, setPrinting] = useState(false)

  const { data, isLoading } = useQuery({ queryKey: ['invoices'], queryFn: () => invoicesApi.list() })
  const invoices = data?.invoices || []

  const onPrint = async (invoice) => {
    setPrinting(true)
    const preview = window.open('', '_blank')
    try {
      const html = await invoicesApi.print(invoice._id)
      if (preview) {
        preview.document.open()
        preview.document.write(html)
        preview.document.close()
      } else {
        openHtmlDocument(html)
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open the invoice'))
    } finally {
      setPrinting(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">Paperwork, without the paper</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">Invoices</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-500">
          Everything charged to your stays. Print one, or ask the desk to email it.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="flex items-center justify-between p-4">
              <div className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-8 w-24" />
            </Card>
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <Card>
          <EmptyState
            art="calendar"
            title="No invoices yet"
            description="One is issued automatically when you check out. Anything before that is still open at the desk."
          />
        </Card>
      ) : (
        <Card className="divide-y divide-stone-100">
          {invoices.map((invoice) => (
            <button
              key={invoice._id}
              type="button"
              onClick={() => setSelected(invoice)}
              className="flex w-full flex-col gap-2 px-4 py-4 text-left transition-colors hover:bg-sand-50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-clay-600">
                  <Receipt size={15} />
                </span>
                <div>
                  <p className="font-mono text-[11px] text-stone-500">{invoice.invoiceNumber}</p>
                  <p className="text-sm text-stone-900">
                    Room {invoice.booking?.room?.roomNumber} · {ROOM_TYPES[invoice.booking?.room?.type]?.label}
                  </p>
                  <p className="text-[11px] text-stone-400">
                    {formatDate(invoice.createdAt)} · {invoice.charges?.length || 0} {invoice.charges?.length === 1 ? 'line' : 'lines'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:text-right">
                <StatusBadge map={INVOICE_STATUS} value={invoice.paymentStatus} />
                <p className="font-display text-sm font-semibold text-stone-900 tabular">
                  {money(invoice.totalAmount, { decimals: 2 })}
                </p>
                <ChevronRight size={14} className="text-stone-300" />
              </div>
            </button>
          ))}
        </Card>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="lg"
        title={selected ? `Invoice ${selected.invoiceNumber}` : ''}
        description={selected ? formatDate(selected.createdAt) : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
            <Button variant="primary" onClick={() => onPrint(selected)} loading={printing}>
              <Printer size={13} /> Print / save PDF
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-sm font-semibold text-[var(--text)]">LuxuryStay</p>
                <p className="text-[10px] text-[var(--muted)]">14 Harbour Walk, Riverside District</p>
              </div>
              <StatusBadge map={INVOICE_STATUS} value={selected.paymentStatus} />
            </div>

            <div className="rounded-lg border border-[var(--border)]">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[var(--border-soft)] bg-[var(--surface-2)] text-2xs uppercase tracking-[0.06em] text-[var(--muted)]">
                    <th className="px-3 py-2 font-medium">Item</th>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(selected.charges || []).map((line, index) => (
                    <tr key={index} className="border-b border-[var(--border-soft)] last:border-0">
                      <td className="px-3 py-2 text-[11px] text-[var(--text-soft)]">{line.description}</td>
                      <td className="px-3 py-2"><Badge tone="neutral">{CHARGE_TYPES[line.type] || line.type}</Badge></td>
                      <td className="px-3 py-2 text-right text-[11px] text-[var(--text)] tabular">{money(line.amount, { decimals: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto w-full max-w-[240px] space-y-1 text-[11px]">
              <div className="flex justify-between text-[var(--muted)]"><span>Subtotal</span><span className="tabular">{money(selected.subtotal, { decimals: 2 })}</span></div>
              <div className="flex justify-between text-[var(--muted)]"><span>Tax</span><span className="tabular">{money(selected.tax, { decimals: 2 })}</span></div>
              <div className="flex justify-between text-[var(--muted)]"><span>Discount</span><span className="tabular">{Number(selected.discount) > 0 ? `−${money(selected.discount, { decimals: 2 })}` : money(0, { decimals: 2 })}</span></div>
              <div className="flex justify-between border-t border-[var(--border)] pt-1 font-display text-sm font-semibold text-[var(--text)]">
                <span>Total</span><span className="tabular">{money(selected.totalAmount, { decimals: 2 })}</span>
              </div>
            </div>

            {selected.notes && <p className="text-[11px] leading-5 text-[var(--muted)]">{selected.notes}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
