import { useEffect, useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Check, Clock, Plus, Sparkles, User } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { housekeepingApi, roomsApi } from '../../api/endpoints'
import { PRIORITY, TASK_STATUS, TASK_TYPES } from '../../utils/constants'
import { housekeepingSchema } from '../../utils/validation'
import { relativeTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const COLUMNS = [
  { id: 'pending', label: 'To do', hint: 'Queued for the floor team' },
  { id: 'in_progress', label: 'In progress', hint: 'Someone is on it' },
  { id: 'completed', label: 'Done', hint: 'Room released back' },
]

function CreateTaskModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const roomsQuery = useQuery({ queryKey: ['rooms', 'all'], queryFn: () => roomsApi.list({ isActive: true }), enabled: open })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(housekeepingSchema),
    defaultValues: { room: '', taskType: 'cleaning', priority: 'medium', notes: '', scheduledAt: '' },
  })

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  const mutation = useMutation({
    mutationFn: (values) =>
      housekeepingApi.create({
        room: values.room,
        taskType: values.taskType,
        priority: values.priority,
        notes: values.notes || '',
        scheduledAt: values.scheduledAt ? new Date(values.scheduledAt).toISOString() : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['housekeeping'] })
      toast.success('Task added to the board')
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not create that task')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a housekeeping task"
      description="It lands in the To do column and can be picked up immediately."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="hk-form" variant="accent" loading={mutation.isPending}>Add task</Button>
        </>
      }
    >
      <form id="hk-form" className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <Field label="Room" htmlFor="hk-room" error={errors.room?.message} required>
          <Select id="hk-room" {...register('room')}>
            <option value="">Choose a room…</option>
            {(roomsQuery.data?.rooms || []).map((room) => (
              <option key={room._id} value={room._id}>
                {room.roomNumber} · {room.type} · {room.status}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Task" htmlFor="hk-type" error={errors.taskType?.message} required>
            <Select id="hk-type" {...register('taskType')}>
              {Object.entries(TASK_TYPES).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="hk-priority" error={errors.priority?.message} required>
            <Select id="hk-priority" {...register('priority')}>
              {Object.entries(PRIORITY).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Scheduled for" htmlFor="hk-scheduled" error={errors.scheduledAt?.message} hint="Optional — leave blank for as soon as possible.">
          <Input id="hk-scheduled" type="datetime-local" {...register('scheduledAt')} />
        </Field>
        <Field label="Notes" htmlFor="hk-notes" error={errors.notes?.message}>
          <Textarea id="hk-notes" rows={2} placeholder="Anything the cleaner should know" {...register('notes')} />
        </Field>
      </form>
    </Modal>
  )
}

export default function AdminHousekeeping() {
  useDocumentTitle('Housekeeping')
  const queryClient = useQueryClient()
  const { hasRole } = useAuth()
  const [creating, setCreating] = useState(false)

  const canCreate = hasRole('admin', 'manager', 'receptionist')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['housekeeping'],
    queryFn: () => housekeepingApi.list(),
    refetchInterval: 60000,
  })

  const tasks = data?.tasks || []

  const grouped = useMemo(
    () =>
      COLUMNS.reduce((acc, column) => {
        acc[column.id] = tasks.filter((task) => task.status === column.id)
        return acc
      }, {}),
    [tasks]
  )

  const mutation = useMutation({
    mutationFn: ({ id, status }) => housekeepingApi.update(id, { status }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['housekeeping'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room-stats'] })
      toast.success(
        variables.status === 'completed'
          ? 'Task completed — room marked available'
          : variables.status === 'in_progress'
            ? 'Task started — room marked cleaning'
            : 'Task moved back to the queue'
      )
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update the task')),
  })

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Housekeeping"
        description="The floor board. Completing a task releases the room back to the front desk."
        actions={
          canCreate ? (
            <Button variant="accent" size="sm" onClick={() => setCreating(true)}>
              <Plus size={14} />
              Add task
            </Button>
          ) : null
        }
      />

      {isError && (
        <Card className="p-4 text-xs text-red-400">
          Could not load the board. <button type="button" className="underline" onClick={() => refetch()}>Retry</button>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((column) => (
          <div key={column.id} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-2)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                  {column.label}
                  <span className="rounded-full bg-[var(--surface-3)] px-1.5 text-[10px] tabular text-[var(--muted)]">
                    {grouped[column.id]?.length || 0}
                  </span>
                </p>
                <p className="mt-0.5 text-[10px] text-[var(--muted)]">{column.hint}</p>
              </div>
              <Badge tone={TASK_STATUS[column.id]?.tone || 'neutral'} dot>
                {TASK_STATUS[column.id]?.label}
              </Badge>
            </div>

            <div className="min-h-[220px] space-y-2.5 p-3">
              {isLoading &&
                Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="mt-2 h-3.5 w-32" />
                    <Skeleton className="mt-3 h-6 w-full" />
                  </div>
                ))}

              {!isLoading && (grouped[column.id] || []).length === 0 && (
                <EmptyState
                  art={column.id === 'completed' ? 'bed' : column.id === 'in_progress' ? 'chat' : 'calendar'}
                  title={column.id === 'completed' ? 'Nothing finished yet' : 'The queue is clear'}
                  description={column.id === 'completed' ? 'Completed tasks will collect here.' : 'New tasks appear here as rooms turn over.'}
                  compact
                />
              )}

              {(grouped[column.id] || []).map((task) => (
                <article
                  key={task._id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 transition-colors hover:border-[var(--border)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[12px] font-medium text-[var(--text)]">Room {task.room?.roomNumber || '—'}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--muted)]">{TASK_TYPES[task.taskType] || task.taskType}</p>
                    </div>
                    <Badge tone={PRIORITY[task.priority]?.tone || 'neutral'}>{PRIORITY[task.priority]?.label}</Badge>
                  </div>

                  {task.notes && <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-[var(--text-soft)]">{task.notes}</p>}

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1">
                      <User size={10} /> {task.assignedTo?.name || 'Unassigned'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={10} /> {relativeTime(task.createdAt)}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {task.status === 'pending' && (
                      <Button size="sm" variant="secondary" className="h-7 flex-1 text-[10px]" onClick={() => mutation.mutate({ id: task._id, status: 'in_progress' })}>
                        Start task
                      </Button>
                    )}
                    {task.status === 'in_progress' && (
                      <>
                        <Button size="sm" variant="accent" className="h-7 flex-1 text-[10px]" onClick={() => mutation.mutate({ id: task._id, status: 'completed' })}>
                          <Check size={11} /> Complete
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => mutation.mutate({ id: task._id, status: 'pending' })}>
                          Pause
                        </Button>
                      </>
                    )}
                    {task.status === 'completed' && (
                      <p className="text-[10px] text-[var(--muted)]">
                        Finished {task.completedAt ? relativeTime(task.completedAt) : 'recently'}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Card className="flex items-start gap-3 p-4">
        <Sparkles size={15} className="mt-0.5 text-[var(--muted)]" />
        <p className="text-xs leading-5 text-[var(--muted)]">
          Housekeeping accounts only see tasks assigned to them. Starting a task sets the room to cleaning; completing
          it marks the room available.
        </p>
      </Card>

      <CreateTaskModal open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}
