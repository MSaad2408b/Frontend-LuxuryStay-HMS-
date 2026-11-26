import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { loginSchema } from '../../utils/validation'
import { authApi } from '../../api/endpoints'
import { useAuthStore } from '../../store/authStore'
import { getErrorMessage } from '../../utils/cn'
import { ADMIN_HOME_BY_ROLE } from '../../layouts/adminNav'
import { Field, Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const setSession = useAuthStore((state) => state.setSession)
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: location.state?.email || '', password: '' },
  })

  useEffect(() => {
    if (new URLSearchParams(location.search).get('expired')) {
      toast.error('Your session ended. Sign in to pick up where you left off.')
    }
  }, [location.search])

  useEffect(() => {
    if (location.state?.email) setValue('email', location.state.email)
  }, [location.state, setValue])

  const mutation = useMutation({ mutationFn: authApi.login })

  const onSubmit = async (values) => {
    setServerError('')
    try {
      const data = await mutation.mutateAsync(values)
      queryClient.clear()
      setSession({ token: data.token, refreshToken: data.refreshToken, user: data.user })
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}`)
      const home = data.user.role === 'guest' ? '/stay' : ADMIN_HOME_BY_ROLE[data.user.role] || '/admin'
      const from = location.state?.from
      const allowed = from && (data.user.role === 'guest' ? from.startsWith('/stay') : from.startsWith('/admin'))
      navigate(allowed ? from : home, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Those details did not match our records.'))
    }
  }

  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-clay-600">Welcome back</p>
      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-stone-900">
        Sign in to your stay
      </h1>
      <p className="mt-1.5 text-sm leading-6 text-stone-500">
        Guests and staff use the same door. We will take you to the right place.
      </p>

      {serverError && (
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5" role="alert">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-500" />
          <p className="text-xs leading-5 text-red-700">{serverError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email address" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password?.message} required>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              invalid={Boolean(errors.password)}
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition-colors hover:text-stone-600"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between">
          <Link to="/forgot-password" className="text-xs font-medium text-stone-600 underline underline-offset-4 hover:text-stone-900">
            Forgot your password?
          </Link>
          <span className="text-[11px] text-stone-400">Takes 30 seconds</span>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || mutation.isPending}>
          Sign in
          <ArrowRight size={15} />
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3">
        <p className="text-[11px] leading-5 text-stone-600">
          New here? Guests can <Link to="/register" className="font-medium text-stone-900 underline underline-offset-2">create an account</Link> in
          a minute. Staff accounts are issued by an administrator — there is no self sign-up for the console.
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-stone-500">
        First time at LuxuryStay?{' '}
        <Link to="/register" className="font-medium text-stone-900 underline underline-offset-4">
          Create a guest account
        </Link>
      </p>
    </div>
  )
}
