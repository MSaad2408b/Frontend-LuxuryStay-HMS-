import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { MessageSquare, Star } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Avatar } from '../../components/ui/Avatar'
import { Modal } from '../../components/ui/Modal'
import { Field, Select, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { feedbackApi } from '../../api/endpoints'
import { FEEDBACK_CATEGORIES } from '../../utils/constants'
import { formatDateTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

function Stars({ rating, size = 13 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          className={index < rating ? 'fill-accent text-accent' : 'text-[var(--border)]'}
        />
      ))}
    </span>
  )
}

function ReplyModal({ feedback, onClose }) {
  const queryClient = useQueryClient()
  const [reply, setReply] = useState(feedback?.adminReply || '')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () => feedbackApi.reply(feedback._id, reply.trim()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] })
      toast.success('Reply saved')
      onClose()
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not save the reply')),
  })

  return (
    <Modal
      open={Boolean(feedback)}
      onClose={onClose}
      title={`Reply to ${feedback?.guest?.name || 'guest'}`}
      description={`${FEEDBACK_CATEGORIES[feedback?.category] || 'Feedback'} · ${feedback?.rating}/5`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            variant="accent"
            loading={mutation.isPending}
            onClick={() => {
              setError('')
              if (reply.trim().length === 0) {
                setError('Write a reply first.')
                return
              }
              mutation.mutate()
            }}
          >
            Save reply
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}
        <div className="rounded-md bg-[var(--surface-2)] px-3 py-2.5">
          <Stars rating={feedback?.rating || 0} />
          <p className="mt-1.5 text-xs leading-5 text-[var(--text-soft)]">{feedback?.comment || 'No comment left.'}</p>
        </div>
        <Field label="Your reply" htmlFor="reply-text" hint="The guest sees this alongside their feedback." required>
          <Textarea
            id="reply-text"
            rows={4}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Thank you for telling us — we have spoken to the team…"
          />
        </Field>
      </div>
    </Modal>
  )
}

export default function AdminFeedback() {
  useDocumentTitle('Feedback')
  const [category, setCategory] = useState('all')
  const [rating, setRating] = useState('all')
  const [replying, setReplying] = useState(null)

  const params = {
    category: category === 'all' ? undefined : category,
    rating: rating === 'all' ? undefined : rating,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['feedback', params],
    queryFn: () => feedbackApi.list(params),
  })

  const items = data?.feedback || []
  const average = items.length
    ? (items.reduce((sum, item) => sum + item.rating, 0) / items.length).toFixed(1)
    : '—'
  const unanswered = items.filter((item) => !item.adminReply).length

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insight"
        title="Guest feedback"
        description="What people said after the door closed. Replies are visible to the guest."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Average rating</p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="font-display text-xl font-semibold text-[var(--text)] tabular">{average}</p>
            <Stars rating={Math.round(Number(average) || 0)} size={11} />
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Responses</p>
          <p className="mt-1 font-display text-xl font-semibold text-[var(--text)] tabular">{items.length}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">Waiting on a reply</p>
          <p className="mt-1 font-display text-xl font-semibold text-[var(--text)] tabular">{unanswered}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={category} onChange={(event) => setCategory(event.target.value)} className="h-8 w-[160px] text-xs" aria-label="Filter by category">
          <option value="all">All categories</option>
          {Object.entries(FEEDBACK_CATEGORIES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <Select value={rating} onChange={(event) => setRating(event.target.value)} className="h-8 w-[130px] text-xs" aria-label="Filter by rating">
          <option value="all">Any rating</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} stars</option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="p-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-3.5 w-full" />
              <Skeleton className="mt-2 h-3.5 w-2/3" />
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState art="chat" title="No feedback in this view" description="Try a different category or rating filter." />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={item.guest?.name} size={30} />
                  <div>
                    <p className="text-xs font-medium text-[var(--text)]">{item.guest?.name || 'Guest'}</p>
                    <p className="text-[10px] text-[var(--muted)]">{formatDateTime(item.createdAt)}</p>
                  </div>
                </div>
                <Badge tone="neutral">{FEEDBACK_CATEGORIES[item.category] || item.category}</Badge>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <Stars rating={item.rating} />
                <span className="text-[10px] text-[var(--muted)]">{item.rating}/5</span>
                {item.booking?.confirmationCode && (
                  <span className="font-mono text-[10px] text-[var(--muted)]">· {item.booking.confirmationCode}</span>
                )}
              </div>

              <p className="mt-2 flex-1 text-xs leading-5 text-[var(--text-soft)]">{item.comment || 'No comment left.'}</p>

              {item.adminReply ? (
                <div className="mt-3 rounded-md border-l-2 border-accent/60 bg-[var(--surface-2)] px-3 py-2">
                  <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    Reply {item.repliedBy?.name ? `· ${item.repliedBy.name}` : ''}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-[var(--text-soft)]">{item.adminReply}</p>
                </div>
              ) : (
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[10px] text-[var(--muted)]">Not answered yet</span>
                  <Button variant="secondary" size="sm" className="h-7 text-[10px]" onClick={() => setReplying(item)}>
                    <MessageSquare size={11} /> Reply
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {replying && <ReplyModal feedback={replying} onClose={() => setReplying(null)} />}
    </div>
  )
}
