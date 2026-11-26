import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Check, Lock, Star } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Select, Textarea } from '../../components/ui/Input'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi, feedbackApi } from '../../api/endpoints'
import { FEEDBACK_CATEGORIES, ROOM_TYPES } from '../../utils/constants'
import { feedbackSchema } from '../../utils/validation'
import { formatDateRange } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

const RATING_WORDS = {
  1: 'Not good',
  2: 'Could be better',
  3: 'Fine',
  4: 'Really good',
  5: 'Wonderful',
}

export default function GuestFeedback() {
  useDocumentTitle('Feedback')
  const { user } = useAuth()
  const [submitted, setSubmitted] = useState(null)
  const [error, setError] = useState('')

  const consented = Boolean(user?.privacyConsent?.privacyPolicy)

  const bookingsQuery = useQuery({ queryKey: ['bookings'], queryFn: () => bookingsApi.list() })
  const stays = (bookingsQuery.data?.bookings || []).filter((booking) => booking.status === 'checked_out')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { rating: 5, category: 'overall', comment: '', booking: '' },
  })

  const rating = watch('rating')
  const category = watch('category')

  const mutation = useMutation({
    mutationFn: (values) =>
      feedbackApi.create({
        rating: Number(values.rating),
        category: values.category,
        comment: values.comment || '',
        booking: values.booking || null,
      }),
    onSuccess: (data) => {
      setSubmitted(data.feedback)
      toast.success('Thank you — the team reads every one')
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not send your feedback')),
  })

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <Card className="p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pine-50 text-pine-700">
            <Check size={22} />
          </span>
          <h1 className="mt-4 font-display text-xl font-semibold text-stone-900">That means a lot</h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            Your {submitted.rating}-star note is with the team. If you left a question, we will reply by email.
          </p>
          <div className="mt-5 rounded-xl bg-sand-50 p-4 text-left">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={13} className={index < submitted.rating ? 'fill-amber-500 text-amber-500' : 'text-sand-300'} />
              ))}
              <span className="ml-1 text-[10px] uppercase tracking-[0.1em] text-stone-400">
                {FEEDBACK_CATEGORIES[submitted.category]}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-stone-600">{submitted.comment || 'No comment left.'}</p>
          </div>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/stay" className="inline-flex h-9 items-center rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800">
              Back to your stay
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmitted(null)
                setError('')
              }}
              className="inline-flex h-9 items-center rounded-lg border border-stone-200 px-4 text-xs text-stone-600 hover:bg-sand-50"
            >
              Leave another
            </button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">Two minutes, honestly</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">How was it?</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-500">
          The good, the bad, the pillow that was too soft. It all goes to the people who can change it.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-5">
          {!consented ? (
            <div className="py-10 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-sand-100 text-clay-600">
                <Lock size={17} />
              </span>
              <p className="mt-3 font-display text-sm font-semibold text-stone-900">Privacy first</p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-stone-500">
                We need your consent before storing feedback against your account.
              </p>
              <Link to="/stay/profile?tab=privacy" className="mt-4 inline-flex h-9 items-center rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800">
                Review privacy choices
              </Link>
            </div>
          ) : (
            <form
              className="space-y-6"
              onSubmit={handleSubmit((values) => {
                setError('')
                mutation.mutate(values)
              })}
              noValidate
            >
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

              <div>
                <p className="text-xs font-medium text-stone-700">Your rating</p>
                <div className="mt-2 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setValue('rating', value, { shouldValidate: true })}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      className="rounded-md p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={value <= rating ? 'fill-amber-500 text-amber-500' : 'text-sand-300'}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-xs text-stone-500">{RATING_WORDS[rating]}</span>
                </div>
                {errors.rating && <p className="mt-1 text-xs text-red-600">{errors.rating.message}</p>}
              </div>

              <div>
                <p className="text-xs font-medium text-stone-700">What is this about?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(FEEDBACK_CATEGORIES).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setValue('category', value, { shouldValidate: true })}
                      className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                        category === value
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 text-stone-600 hover:bg-sand-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Anything you want to add?" htmlFor="comment" error={errors.comment?.message} hint="Specifics help more than adjectives.">
                <Textarea id="comment" rows={4} placeholder="The shower pressure was excellent. The lift was slow." {...register('comment')} />
              </Field>

              {stays.length > 0 && (
                <Field label="Which stay?" htmlFor="booking" error={errors.booking?.message} hint="Optional — it helps us match the note to the room.">
                  <Select id="booking" {...register('booking')}>
                    <option value="">Prefer not to say</option>
                    {stays.map((stay) => (
                      <option key={stay._id} value={stay._id}>
                        Room {stay.room?.roomNumber} · {ROOM_TYPES[stay.room?.type]?.label} · {formatDateRange(stay.checkInDate, stay.checkOutDate)}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
                <p className="text-[10px] text-stone-400">Signed as {user?.name}. You can ask us to delete it.</p>
                <Button type="submit" loading={mutation.isPending}>Send feedback</Button>
              </div>
            </form>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="bg-sand-50 p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">What happens next</h2>
            <ol className="mt-3 space-y-2.5 text-[11px] leading-5 text-stone-600">
              <li className="flex gap-2"><span className="font-mono text-stone-400">01</span> A manager reads it the same day.</li>
              <li className="flex gap-2"><span className="font-mono text-stone-400">02</span> Anything about the room goes straight to housekeeping.</li>
              <li className="flex gap-2"><span className="font-mono text-stone-400">03</span> If you asked a question, we reply by email.</li>
            </ol>
          </Card>
          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">Rather say it in person?</h2>
            <p className="mt-1 text-[11px] leading-5 text-stone-500">
              The desk is staffed around the clock. Dial 0 from the room, or come down — the coffee is better there.
            </p>
            <Link to="/stay/help" className="mt-3 inline-flex text-[11px] font-medium text-clay-700 hover:underline">
              Contact options
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
