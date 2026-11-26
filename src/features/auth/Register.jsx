import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { registerSchema } from '../../utils/validation'
import { authApi } from '../../api/endpoints'
import { fieldErrors, getErrorMessage } from '../../utils/cn'
import { Field, Input, Textarea, Checkbox } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

export default function Register() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [policyOpen, setPolicyOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      contact: '',
      address: '',
      password: '',
      confirmPassword: '',
      acceptPrivacyPolicy: false,
      acceptMarketing: true,
    },
  })

  const mutation = useMutation({ mutationFn: authApi.register })

  const onSubmit = async (values) => {
    setServerError('')
    try {
      const payload = {
        name: values.name,
        email: values.email,
        contact: values.contact,
        address: values.address,
        password: values.password,
        acceptPrivacyPolicy: true,
        acceptMarketing: Boolean(values.acceptMarketing),
      }
      const data = await mutation.mutateAsync(payload)
      toast.success(`Welcome to LuxuryStay, ${data.user.name.split(' ')[0]}. Sign in when you are ready.`)
      navigate('/login', { replace: true, state: { email: values.email } })
    } catch (error) {
      const fields = fieldErrors(error)
      Object.entries(fields).forEach(([field, message]) => {
        if (field in values) setError(field, { message })
      })
      setServerError(getErrorMessage(error, 'We could not create that account.'))
    }
  }

  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-clay-600">First visit</p>
      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-stone-900">
        Create your guest account
      </h1>
      <p className="mt-1.5 text-sm leading-6 text-stone-500">
        One account for bookings, room service and your invoices. No app to download.
      </p>

      {serverError && (
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5" role="alert">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-500" />
          <p className="text-xs leading-5 text-red-700">{serverError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" autoComplete="name" placeholder="Maya Fernandes" invalid={Boolean(errors.name)} {...register('name')} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="email" error={errors.email?.message} required>
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" invalid={Boolean(errors.email)} {...register('email')} />
          </Field>
          <Field label="Phone" htmlFor="contact" error={errors.contact?.message} hint="Include the country code" required>
            <Input id="contact" autoComplete="tel" placeholder="+1 415 555 0134" invalid={Boolean(errors.contact)} {...register('contact')} />
          </Field>
        </div>

        <Field label="Address" htmlFor="address" error={errors.address?.message} required>
          <Textarea id="address" rows={2} autoComplete="street-address" placeholder="Street, city, country" invalid={Boolean(errors.address)} {...register('address')} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters" required>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Choose a password"
                invalid={Boolean(errors.password)}
                className="pr-10"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message} required>
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat it"
              invalid={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
          </Field>
        </div>

        <div className="space-y-2.5 rounded-xl border border-sand-200 bg-sand-50 p-3.5">
          <Checkbox
            id="acceptPrivacyPolicy"
            label={
              <span>
                I agree to the{' '}
                <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setPolicyOpen(true) }} className="font-medium text-clay-700 underline underline-offset-2">
                  privacy policy
                </button>
              </span>
            }
            description="We store your contact details to run your stay, nothing else."
            {...register('acceptPrivacyPolicy')}
          />
          {errors.acceptPrivacyPolicy && (
            <p className="pl-7 text-xs text-red-600" role="alert">{errors.acceptPrivacyPolicy.message}</p>
          )}
          <Checkbox
            id="acceptMarketing"
            label="Send me the occasional seasonal offer"
            description="Twice a year, at most. Unsubscribe any time."
            {...register('acceptMarketing')}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || mutation.isPending}>
          Create account
          <ArrowRight size={15} />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-stone-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-stone-900 underline underline-offset-4">
          Sign in
        </Link>
      </p>

      <Modal
        open={policyOpen}
        onClose={() => setPolicyOpen(false)}
        title="Privacy, in plain words"
        description="The short version of what we collect and why."
        footer={<Button variant="primary" onClick={() => setPolicyOpen(false)}>Understood</Button>}
      >
        <ul className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
          <li><strong className="text-[var(--text)]">What we keep.</strong> Your name, email, phone and address — encrypted at rest — plus your bookings, invoices and requests.</li>
          <li><strong className="text-[var(--text)]">Who sees it.</strong> The front desk and managers who need it to run your stay. Nobody else.</li>
          <li><strong className="text-[var(--text)]">Your controls.</strong> Export everything as JSON, or ask us to anonymise your account, from Profile → Privacy.</li>
          <li><strong className="text-[var(--text)]">Marketing.</strong> Optional, and separate from the consent we need to hold your reservation.</li>
        </ul>
      </Modal>
    </div>
  )
}
