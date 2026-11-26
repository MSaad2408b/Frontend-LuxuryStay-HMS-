import { create } from 'zustand'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'

const useConfirmStore = create((set, get) => ({
  open: false,
  options: {},
  resolver: null,
  ask: (options) =>
    new Promise((resolve) => {
      set({ open: true, options, resolver: resolve })
    }),
  settle: (value) => {
    const resolver = get().resolver
    set({ open: false, resolver: null })
    if (resolver) resolver(value)
  },
}))

export const confirm = (options) => useConfirmStore.getState().ask(options)

export function ConfirmHost() {
  const { open, options, settle } = useConfirmStore()
  const danger = options.tone !== 'accent'

  return (
    <Modal
      open={open}
      onClose={() => settle(false)}
      size="sm"
      title={options.title || 'Are you sure?'}
      footer={
        <>
          <Button variant="ghost" onClick={() => settle(false)}>
            {options.cancelLabel || 'Keep it'}
          </Button>
          <Button variant={danger ? 'danger' : 'accent'} onClick={() => settle(true)} autoFocus>
            {options.confirmLabel || 'Confirm'}
          </Button>
        </>
      }
    >
      <div className="flex gap-3.5">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            danger ? 'bg-red-500/12 text-red-500' : 'bg-accent/15 text-accent'
          }`}
        >
          {danger ? <Trash2 size={16} /> : <AlertTriangle size={16} />}
        </span>
        <p className="text-sm leading-6 text-[var(--text-soft)]">{options.description || 'This cannot be undone.'}</p>
      </div>
    </Modal>
  )
}
