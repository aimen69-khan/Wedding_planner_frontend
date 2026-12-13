'use client'

// Dedicated /login page — a real route (not a popup), so it cannot
// auto-close on backdrop click or Escape. Supports a `?redirect=`
// query param so the booking flow can send a logged-out visitor
// here and bounce them back to the exact hall they were trying to
// book after they authenticate.
//
// Premium split-screen layout:
//   • Left panel (desktop): full-bleed wedding hero image with gold
//     gradient overlay, the Mehfil Bithao crest, a tagline and a
//     row of live venue stats — same burgundy/cream/gold identity.
//   • Right panel: the form (email, password w/ show-hide, remember
//     me, forgot password, loading button, signup link).
//
// Other features (per the auth spec):
//   • Inline + top-level error banners with the REAL backend message
//   • Pre-checks backend health on mount (dead server → banner)
//   • Friendly "Please log in to book this hall" notice when arrived
//     from a hall via ?redirect=/halls/:id
//   • Responsive: split on desktop, stacked with the hero image as a
//     banner on mobile/tablet
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ArrowLeft, ShieldCheck, ServerCrash, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react'
import Input from '@/components/ui/Input'
import { authApi } from '@/lib/api/auth'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import { HERO_IMAGE } from '@/lib/utils/images'

const REMEMBER_KEY = 'sp_remember_email'

export default function LoginClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setAuth } = useAuthStore()
  const { loadBookings } = useBookingStore()
  const { loadFavs } = useFavStore()

  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [serverDown, setServerDown] = useState(false)
  const [checkingServer, setCheckingServer] = useState(true)
  const [showPw, setShowPw] = useState(false)
  const [showForgot, setShowForgot] = useState(false)

  const redirect = searchParams?.get('redirect') || '/'
  const safeRedirect = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
  const fromBooking = safeRedirect.startsWith('/halls/')

  const { register, handleSubmit, formState: { errors }, setError, setValue } = useForm({
    defaultValues: { email: '', password: '', remember: false },
  })

  useEffect(() => {
    let active = true
    authApi.getHealth()
      .then(() => active && setServerDown(false))
      .catch(() => active && setServerDown(true))
      .finally(() => active && setCheckingServer(false))
    return () => { active = false }
  }, [])

  useEffect(() => {
    try {
      const e = localStorage.getItem(REMEMBER_KEY)
      if (e) { setValue('email', e); setValue('remember', true) }
    } catch {}
  }, [setValue])

  const extractErr = (e) => {
    if (e.response?.data?.message) return e.response.data.message
    if (e.response?.data?.error)   return e.response.data.error
    if (e.response?.status === 0 || e.message === 'Network Error')
      return 'Cannot reach the server. Is the backend running on :5000?'
    if (e.request && !e.response)
      return 'No response from server. Check your connection and try again.'
    return e.message || 'Login failed. Please try again.'
  }

  const onSubmit = async (data) => {
    setLoading(true)
    setFormError('')
    try {
      const res = await authApi.login({ email: data.email.trim(), password: data.password })
      setAuth(res.data.user, res.data.accessToken)
      loadBookings(res.data.user._id)
      loadFavs(res.data.user._id)
      try {
        if (data.remember) localStorage.setItem(REMEMBER_KEY, data.email.trim())
        else localStorage.removeItem(REMEMBER_KEY)
      } catch {}
      toast.success(`Welcome back, ${res.data.user.fullName.split(' ')[0]}! 💍`)
      router.push(safeRedirect)
    } catch (e) {
      const msg = extractErr(e)
      setFormError(msg)
      setError('password', { message: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2 bg-cream">
      {/* ── LEFT: Brand / hero panel (desktop full-height, mobile banner) ── */}
      <div className="relative min-h-[34vh] lg:min-h-screen overflow-hidden flex items-center justify-center">
        <img
          src={HERO_IMAGE}
          alt="Wedding venue"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Burgundy gradient overlay + subtle gold filigree texture */}
        <div className="absolute inset-0 bg-gradient-to-br from-burg-ink/85 via-burg/75 to-burg-light/85" />
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A24B'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")` }}
        />

        <div className="relative z-10 text-center px-6 py-12 lg:py-0 text-white max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-5xl mb-3 inline-block animate-float">💍
          </motion.div>
          <h1 className="font-playfair text-3xl sm:text-4xl font-bold text-gold mb-3">
            Mehfil Bithao
          </h1>
          <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-6">
            Pakistan's all-in-one wedding venue platform. Browse verified halls, compare prices, and book your dream venue in minutes.
          </p>
          {/* Trust badges row */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 text-gold/90 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={16} /> Secure</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles size={16} /> 142+ Venues</span>
            <span className="inline-flex items-center gap-1.5">💍 11 Cities</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Form panel ── */}
      <div className="flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">

          <Link href="/" className="inline-flex items-center gap-1.5 text-burg/70 hover:text-burg text-sm font-medium mb-5 transition-colors">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-blush-2"
          >
            {/* Header strip */}
            <div className="bg-gradient-to-r from-burg-dark to-burg px-7 py-6 text-center">
              <h2 className="font-playfair text-2xl font-bold text-gold">Welcome Back</h2>
              <p className="text-sm text-white/70 mt-1">Login to book halls &amp; manage your wedding</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-7 flex flex-col gap-4">
              {fromBooking && (
                <div className="bg-blush border-2 border-gold/40 rounded-xl px-4 py-3 text-sm text-burg flex items-start gap-2">
                  <span className="text-base shrink-0">🔐</span>
                  <span className="leading-snug">
                    Please log in or create an account to book this hall. We'll bring you right back to it after you're signed in.
                  </span>
                </div>
              )}

              {!checkingServer && serverDown && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-start gap-2">
                  <ServerCrash size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Cannot reach the server.</p>
                    <p className="text-xs mt-0.5">
                      Start the backend with <code className="bg-red-100 px-1 rounded">npm run dev</code> in
                      <code className="bg-red-100 px-1 rounded mx-1">backend/</code> (port 5000) and make sure MongoDB is running.
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2">
                  <span className="text-base shrink-0">⚠️</span>
                  <span className="leading-snug">{formError}</span>
                </div>
              )}

              <Input label="Email" type="email" placeholder="fatima@email.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })}
                error={errors.email?.message} />

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('password', { required: 'Password is required' })}
                    className={`input-field pr-11 ${errors.password ? 'border-red-400' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-burg transition-colors"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                  <input type="checkbox" {...register('remember')} className="w-4 h-4 accent-burg rounded" />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgot(s => !s)}
                  className="text-sm text-burg font-semibold hover:text-burg-ink transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {showForgot && (
                <div className="bg-cream border border-blush-2 rounded-xl px-4 py-3 text-xs text-gray-600 flex items-start gap-2">
                  <KeyRound size={16} className="shrink-0 mt-0.5 text-burg" />
                  <div className="leading-relaxed">
                    <p className="font-semibold text-burg mb-1">Password reset</p>
                    This demo backend doesn't send reset emails. To reset a password, contact the site admin, or create a new account with a different email — it's free and instant.
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading || serverDown}
                className="btn-primary w-full py-3.5 text-base mt-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-burg/30 border-t-burg rounded-full animate-spin" /> Logging in…</>
                ) : '🔓 Login to My Account'}
              </button>

              <p className="text-center text-sm text-gray-500">
                Don't have an account?{' '}
                <Link href={`/signup${safeRedirect !== '/' ? `?redirect=${encodeURIComponent(safeRedirect)}` : ''}`}
                  className="text-burg font-bold underline hover:text-burg-ink">Sign up free →</Link>
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
