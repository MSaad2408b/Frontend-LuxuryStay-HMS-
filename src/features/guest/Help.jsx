import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Clock, Mail, MapPin, MessageSquare, Phone, Plus, Send, Wrench } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Input'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { bookingsApi, maintenanceApi, serviceApi } from '../../api/endpoints'
import { getErrorMessage } from '../../utils/cn'

const FAQS = [
  {
    q: 'What time can I check in and out?',
    a: 'Rooms are ready from 3:00 pm and check-out is by 12:00 pm. If you arrive early, leave your bags with the desk and take a coffee in the courtyard. Late check-out is free when the room allows — just ask the night before.',
  },
  {
    q: 'Is breakfast included?',
    a: 'Yes, for every room. It runs from 7:00 to 11:00 am in the courtyard, or we can send a tray up. Tell us the night before if you have an early start and we will pack something.',
  },
  {
    q: 'How do I cancel or change a booking?',
    a: 'Open My stays, choose the reservation and cancel — free up to 48 hours before arrival. For date changes, send the desk a request; we will move you if the room is free.',
  },
  {
    q: 'Do you have parking?',
    a: 'There are eight spaces in the courtyard, first come first served, at $18 a night. The nearest public garage is a four-minute walk at Harbour Walk East.',
  },
  {
    q: 'Can I leave my luggage after check-out?',
    a: 'Of course. The bell desk holds bags until 8:00 pm on your departure day, at no charge.',
  },
  {
    q: 'Is the hotel accessible?',
    a: 'The lobby, restaurant and six ground-floor rooms are step-free. Two rooms have roll-in showers. Tell us what you need and we will confirm the right room before you book.',
  },
]

export default function GuestHelp() {
  useDocumentTitle('Help & support')
  const { user } = useAuth()
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [issue, setIssue] = useState('')
  const [issueSent, setIssueSent] = useState(false)
  const [issueError, setIssueError] = useState('')

  const consented = Boolean(user?.privacyConsent?.privacyPolicy)

  const bookingsQuery = useQuery({ queryKey: ['bookings'], queryFn: () => bookingsApi.list() })
  const currentStay = (bookingsQuery.data?.bookings || []).find((booking) =>
    ['reserved', 'checked_in'].includes(booking.status)
  )

  const issueMutation = useMutation({
    mutationFn: () =>
      maintenanceApi.create({
        room: currentStay.room?._id || currentStay.room,
        issue: issue.trim(),
        description: 'Reported by the guest from the help page.',
        priority: 'medium',
      }),
    onSuccess: () => {
      setIssueSent(true)
      setIssue('')
      toast.success('Maintenance has been told')
    },
    onError: (err) => setIssueError(getErrorMessage(err, 'Could not report that issue')),
  })

  const mutation = useMutation({
    mutationFn: () => serviceApi.create({ serviceType: 'other', details: message.trim() }),
    onSuccess: () => {
      setSent(true)
      setMessage('')
      toast.success('Message sent to the front desk')
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not send that message')),
  })

  return (
    <div className="space-y-6">
      <header className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">We are here</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">Help &amp; support</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-500">
          A person answers the phone, day or night. If it is quicker to write, use the form below.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <a href="tel:+14155550134" className="group rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-card">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-clay-50 text-clay-600">
            <Phone size={15} />
          </span>
          <p className="mt-3 font-display text-sm font-semibold text-stone-900">Call the desk</p>
          <p className="mt-0.5 text-[11px] text-stone-500">+1 (415) 555-0134</p>
          <p className="mt-1 text-[10px] text-stone-400">Answered 24 hours</p>
        </a>
        <a href="mailto:stay@luxurystay.example" className="group rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-card">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-amber-700">
            <Mail size={15} />
          </span>
          <p className="mt-3 font-display text-sm font-semibold text-stone-900">Email us</p>
          <p className="mt-0.5 text-[11px] text-stone-500">stay@luxurystay.example</p>
          <p className="mt-1 text-[10px] text-stone-400">Usually within two hours</p>
        </a>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-50 text-pine-700">
            <MapPin size={15} />
          </span>
          <p className="mt-3 font-display text-sm font-semibold text-stone-900">Find us</p>
          <p className="mt-0.5 text-[11px] text-stone-500">14 Harbour Walk, Riverside</p>
          <p className="mt-1 text-[10px] text-stone-400">Two minutes from the pier</p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="p-5">
          <h2 className="font-display text-sm font-semibold text-stone-900">Questions we get a lot</h2>
          <div className="mt-2 divide-y divide-stone-100">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-medium text-stone-800 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Plus size={14} className="shrink-0 text-stone-400 transition-transform duration-200 group-open:rotate-45" />
                </summary>
                <p className="mt-2 pr-6 text-[11px] leading-5 text-stone-500">{item.a}</p>
              </details>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <MessageSquare size={14} className="text-stone-400" />
              <h2 className="font-display text-sm font-semibold text-stone-900">Send a note</h2>
            </div>

            {sent ? (
              <div className="mt-4 rounded-xl bg-pine-50 p-4 text-center">
                <p className="text-xs font-medium text-pine-700">On its way to the desk.</p>
                <p className="mt-1 text-[11px] leading-5 text-pine-700/70">We reply by email unless you are still in the building.</p>
                <button type="button" onClick={() => setSent(false)} className="mt-3 text-[11px] font-medium text-clay-700 underline underline-offset-2">
                  Send another
                </button>
              </div>
            ) : !consented ? (
              <div className="mt-4 rounded-xl bg-sand-50 p-4">
                <p className="text-[11px] leading-5 text-stone-600">
                  We need your privacy consent before passing a message to the team.
                </p>
                <Link to="/stay/profile?tab=privacy" className="mt-2 inline-flex text-[11px] font-medium text-clay-700 underline underline-offset-2">
                  Review privacy choices
                </Link>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {error && <p className="rounded-md bg-red-50 px-3 py-2 text-[11px] text-red-700">{error}</p>}
                <Textarea
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Could we get two extra towels and a late check-out on Sunday?"
                  aria-label="Your message to the front desk"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1 text-[10px] text-stone-400">
                    <Clock size={10} /> Replies in order of arrival
                  </p>
                  <Button
                    size="sm"
                    disabled={message.trim().length < 3}
                    loading={mutation.isPending}
                    onClick={() => {
                      setError('')
                      mutation.mutate()
                    }}
                  >
                    <Send size={12} /> Send
                  </Button>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Wrench size={14} className="text-stone-400" />
              <h2 className="font-display text-sm font-semibold text-stone-900">Something in the room?</h2>
            </div>

            {!currentStay ? (
              <p className="mt-3 text-[11px] leading-5 text-stone-500">
                You can report a fault while you are staying with us. For anything else, call the desk on 0.
              </p>
            ) : issueSent ? (
              <div className="mt-3 rounded-xl bg-pine-50 p-4">
                <p className="text-xs font-medium text-pine-700">Logged for room {currentStay.room?.roomNumber}.</p>
                <p className="mt-1 text-[11px] leading-5 text-pine-700/70">
                  Maintenance will come up. If it is urgent, call 0 so we can move faster.
                </p>
                <button type="button" onClick={() => setIssueSent(false)} className="mt-2 text-[11px] font-medium text-clay-700 underline underline-offset-2">
                  Report another
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {issueError && <p className="rounded-md bg-red-50 px-3 py-2 text-[11px] text-red-700">{issueError}</p>}
                <Textarea
                  rows={3}
                  value={issue}
                  onChange={(event) => setIssue(event.target.value)}
                  placeholder={`e.g. The shower is draining slowly in room ${currentStay.room?.roomNumber}`}
                  aria-label="Describe the problem in your room"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] text-stone-400">Room {currentStay.room?.roomNumber}</p>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={issue.trim().length < 4}
                    loading={issueMutation.isPending}
                    onClick={() => {
                      setIssueError('')
                      issueMutation.mutate()
                    }}
                  >
                    Report issue
                  </Button>
                </div>
              </div>
            )}
          </Card>

          <Card className="bg-stone-900 p-5 text-white">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/50">In the building</p>
            <p className="mt-2 font-display text-sm font-semibold">Dial 0 from the room phone</p>
            <p className="mt-1 text-[11px] leading-5 text-white/60">
              Fastest for anything urgent — a leak, a lost key, a taxi in ten minutes.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
