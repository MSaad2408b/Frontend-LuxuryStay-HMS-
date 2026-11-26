import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Settings2, Trash2 } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { settingsApi } from '../../api/endpoints'
import { formatDateTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const parseValue = (raw) => {
  const trimmed = raw.trim()
  if (trimmed === '') return ''
  try {
    return JSON.parse(trimmed)
  } catch {
    return raw
  }
}

const displayValue = (value) => {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function SettingModal({ setting, open, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(setting)
  const [key, setKey] = useState(setting?.key || '')
  const [raw, setRaw] = useState(setting ? displayValue(setting.value) : '')
  const [description, setDescription] = useState(setting?.description || '')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () => settingsApi.upsert({ key: key.trim(), value: parseValue(raw), description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success(isEdit ? 'Setting saved' : 'Setting created')
      onClose()
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not save the setting')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit setting' : 'New setting'}
      description="Stored as a mixed value — numbers and JSON keep their type, everything else is a string."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            variant="accent"
            loading={mutation.isPending}
            onClick={() => {
              setError('')
              if (!key.trim()) {
                setError('A key is required.')
                return
              }
              mutation.mutate()
            }}
          >
            Save setting
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}
        <Field label="Key" htmlFor="setting-key" hint="Lowercase with underscores — e.g. tax_rate" required>
          <Input
            id="setting-key"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            disabled={isEdit}
            placeholder="tax_rate"
            className="font-mono text-xs"
          />
        </Field>
        <Field label="Value" htmlFor="setting-value" hint='Examples: 12.5 · true · "v2.0" · {"key":"value"}' required>
          <Textarea id="setting-value" rows={4} value={raw} onChange={(event) => setRaw(event.target.value)} className="font-mono text-xs" />
        </Field>
        <Field label="Description" htmlFor="setting-description" hint="Explain what this changes, for the next person.">
          <Input id="setting-description" value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
      </div>
    </Modal>
  )
}

export default function AdminSettings() {
  useDocumentTitle('Settings')
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)

  const { data, isLoading } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.list })
  const settings = data?.settings || []

  const remove = async (setting) => {
    const ok = await confirm({
      title: `Delete “${setting.key}”?`,
      description: 'The application falls back to its default value. This cannot be undone.',
      confirmLabel: 'Delete setting',
    })
    if (!ok) return
    try {
      await settingsApi.remove(setting._id)
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Setting deleted')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the setting'))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="Hotel-wide values: tax rate, policy versions, notification toggles. Admin only."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} />
            New setting
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : settings.length === 0 ? (
          <EmptyState
            art="calendar"
            title="No settings yet"
            description="The API falls back to environment defaults until you add keys here."
            action={<Button variant="outline" size="sm" onClick={() => setCreating(true)}>Add the first one</Button>}
          />
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {settings.map((setting) => (
              <div key={setting._id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-sm bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text)]">
                      {setting.key}
                    </code>
                    <span className="text-[10px] text-[var(--muted)]">
                      updated {formatDateTime(setting.updatedAt)}
                    </span>
                  </div>
                  <p className="mt-1 break-words font-mono text-[11px] text-[var(--text-soft)]">{displayValue(setting.value)}</p>
                  {setting.description && <p className="mt-1 text-[11px] text-[var(--muted)]">{setting.description}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px]" onClick={() => setEditing(setting)}>
                    <Pencil size={12} /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] text-red-400" onClick={() => remove(setting)}>
                    <Trash2 size={12} /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <Settings2 size={15} className="mt-0.5 text-[var(--muted)]" />
        <p className="text-xs leading-5 text-[var(--muted)]">
          Changing <code className="text-[11px] text-[var(--text-soft)]">tax_rate</code> affects invoices raised from
          then on. Existing invoices keep the tax they were issued with.
        </p>
      </div>

      {creating && <SettingModal open setting={null} onClose={() => setCreating(false)} />}
      {editing && <SettingModal open setting={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
