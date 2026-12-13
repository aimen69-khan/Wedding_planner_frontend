'use client'

// Dedicated /signup page — a real route (not a popup), so it cannot
// auto-close on backdrop click or Escape. Supports `?redirect=` so
// the booking flow can send a logged-out visitor here and bounce them
// back to the exact hall after they sign up.
//
// Premium split-screen layout (mirrors /login):
//   • Left panel (desktop): full-bleed wedding hero image with gold
//     gradient overlay, the Mehfil Bithao crest, a tagline and a
//     row of live venue stats — burgundy/cream/gold identity.
//   • Right panel: a two-step form — role picker, then account
//     details with password-strength meter, show/hide toggles, live
//     phone/CNIC formatting, terms checkbox, loading button, login
//     link.
//
// Per the auth spec, the form collects:
//   • Full name, Email, Phone, CNIC, Password (min 8) + Confirm (match)
//   • Show/hide password toggle on both password fields
//   • Password strength meter (lib/utils/password.js)
//   • Terms & conditions checkbox (required)
//   • Create Account button with loading state
//   • Link to /login
//
// Keeps the role-picker as step 1 (vendor vs customer) because the
// backend's /auth/register requires a role and vendor sign-ups carry
// extra business fields. Validation, password matching and duplicate
// email/phone/CNIC handling all surface the REAL backend message.
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { ArrowLeft, ShieldCheck, Sparkles, ServerCrash, Eye, EyeOff, Check, ChevronRight } from 'lucide-react'
import Input, { Select, Textarea } from '@/components/ui/Input'
import { authApi } from '@/lib/api/auth'
import { normalizePhone, normalizeCnic, formatPhoneLive, formatCnicLive } from '@/lib/utils/phone'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import { ROLE_ICONS, ROLE_LABELS, PAKISTANI_CITIES } from '@/lib/utils/format'
import { HERO_IMAGE } from '@/lib/utils/images'
import { scorePassword } from '@/lib/utils/password'
import clsx from 'clsx'

const CUSTOMER_ROLES = ['customer']
const ALL_ROLES = Object.keys(ROLE_LABELS)

export default function SignupClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setAuth } = useAuthStore()
  const { loadBookings } = useBookingStore()
  const { loadFavs } = useFavStore()

  const [step, setStep] = useState(1)
  const [selectedRole, setSelectedRole] = useState('customer')
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [serverDown, setServerDown] = useState(false)
  const [checkingServer, setCheckingServer] = useState(true)
  const [showPw, setShowPw] = useState(false)
  const [showPw2, setShowPw2] = useState(false)

  // Booking flow bounce-back: ?redirect=/halls/<id>
  const redirect = searchParams?.get('redirect') || '/'
  const safeRedirect = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
  const fromBooking = safeRedirect.startsWith('/halls/')

  const { register, handleSubmit, formState: { errors }, setError, reset, watch, setValue } = useForm({
    defaultValues: { fullName: '', email: '', phone: '', cnic: '', password: '', confirm: '', agree: false },
  })
  const isVendor = !CUSTOMER_ROLES.includes(selectedRole)
  const pwValue = watch('password')
  const pwScore = scorePassword(pwValue)

  // Probe the backend on mount — a dead server shows a banner up-front.
  useEffect(() => {
    let active = true
    authApi.getHealth()
      .then(() => active && setServerDown(false))
      .catch(() => active && setServerDown(true))
      .finally(() => active && setCheckingServer(false))
    return () => { active = false }
  }, [])

  const extractErr = (e) => {
    if (e.response?.data?.message) return e.response.data.message
    if (e.response?.data?.error)   return e.response.data.error
    if (e.response?.status === 0 || e.message === 'Network Error')
      return 'Cannot reach the server. Is the backend running on :5000?'
    if (e.request && !e.response)
      return 'No response from server. Check your connection and try again.'
    return e.message || 'Registration failed. Please try again.'
  }

  const onSubmit = async (data) => {
    // Client-side guard: passwords must match before we hit the network.
    if (data.password !== data.confirm) {
      setError('confirm', { message: 'Passwords do not match' })
      return
    }
    if (!data.agree) {
      setError('agree', { message: 'Please accept the terms to continue' })
      return
    }
    setLoading(true)
    setFormError('')
    try {
      const payload = {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: normalizePhone(data.phone),   // +92 300… / 03001234567 → 0300-1234567
        cnic: normalizeCnic(data.cnic),       // 12345 1234567 1 → 12345-1234567-1
        password: data.password, role: selectedRole,
        city: data.city || 'Karachi',
      }
      if (isVendor) {
        payload.businessName        = data.businessName || payload.fullName
        payload.businessDescription = data.businessDescription || ''
        payload.yearsOfExperience  = data.years || '0'
        payload.basePrice           = data.basePrice || '0'
      }
      const res = await authApi.register(payload)
      setAuth(res.data.user, res.data.accessToken)
      loadBookings(res.data.user._id)
      loadFavs(res.data.user._id)
      toast.success(`Welcome to Mehfil Bithao, ${data.fullName.split(' ')[0]}! 🎉`, { duration: 4000 })
      router.push(safeRedirect)
    } catch (e) {
      const msg = extractErr(e)
      setFormError(msg)
      // Map the backend's duplicate-field message onto the right input.
      const lower = msg.toLowerCase()
      if (lower.includes('email'))         setError('email',    { message: msg })
      else if (lower.includes('phone'))    setError('phone',    { message: msg })
      else if (lower.includes('cnic'))     setError('cnic',     { message: msg })
      else if (lower.includes('password')) setError('password', { message: msg })
    } finally {
      setLoading(false)
    }
  }

  const backToStep1 = () => { setStep(1); setFormError('') }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2 bg-cream">
      {/* ── LEFT: Brand / hero panel (desktop full-height, mobile banner) ── */}
      <div className="relative min-h-[34vh] lg:min-h-screen overflow-hidden flex items-center justify-center">
        <img
          src={HERO_IMAGE}
          alt="Wedding venue"
          className="absolute inset-0 w-full h-full object-cover"
        />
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
            Begin Your Wedding Journey
          </h1>
          <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-6">
            Join Pakistan's all-in-one wedding platform. Verified venues, real pricing, and trusted vendors — all in one place.
          </p>
          <div className="flex items-center justify-center gap-4 sm:gap-6 text-gold/90 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={16} /> Secure</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles size={16} /> Free to join</span>
            <span className="inline-flex items-center gap-1.5">📦 No credit card</span>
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
              <h2 className="font-playfair text-2xl font-bold text-gold">Create Your Account</h2>
              <p className="text-sm text-white/70 mt-1">Join Pakistan's all-in-one wedding platform</p>
              {/* step indicator */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className={clsx('h-1.5 rounded-full transition-all', step === 1 ? 'w-8 bg-gold' : 'w-4 bg-white/30')} />
                <span className={clsx('h-1.5 rounded-full transition-all', step === 2 ? 'w-8 bg-gold' : 'w-4 bg-white/30')} />
              </div>
            </div>

            <div className="p-6 sm:p-7">
              {/* "Login to book this hall" notice */}
              {fromBooking && (
                <div className="mb-5 bg-blush border-2 border-gold/40 rounded-xl px-4 py-3 text-sm text-burg flex items-start gap-2">
                  <span className="text-base shrink-0">🔐</span>
                  <span className="leading-snug">
                    Please create an account to book this hall. We'll bring you right back to it after you're signed up.
                  </span>
                </div>
              )}

              {/* Server-down banner — checked on mount */}
              {!checkingServer && serverDown && (
                <div className="mb-5 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-start gap-2">
                  <ServerCrash size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Cannot reach the server.</p>
                    <p className="text-xs mt-0.5">
                      The backend isn't responding. Start it with <code className="bg-red-100 px-1 rounded">npm run dev</code> in the
                      <code className="bg-red-100 px-1 rounded mx-1">backend/</code> folder (port 5000) and make sure MongoDB is running. Signup can't work until then.
                    </p>
                  </div>
                </div>
              )}

              {/* Top-level error banner — shows the REAL backend message */}
              {formError && (
                <div className="mb-5 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2">
                  <span className="text-base shrink-0">⚠️</span>
                  <span className="leading-snug">{formError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {/* Step 1 — Role picker */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">I am joining as *</p>
                    <div className="grid grid-cols-2 gap-2.5 mb-6 max-h-72 overflow-y-auto pr-1 scrollbar-hide">
                      {ALL_ROLES.map(role => (
                        <button
                          key={role} type="button"
                          onClick={() => setSelectedRole(role)}
                          className={clsx(
                            'flex items-center gap-2.5 p-3 border-2 rounded-xl transition-all duration-150 text-left',
                            selectedRole === role
                              ? 'border-burg bg-burg text-gold shadow-md'
                              : 'border-blush-2 hover:border-burg hover:bg-blush'
                          )}
                        >
                          <span className="text-lg shrink-0">{ROLE_ICONS[role]}</span>
                          <span className={clsx('text-xs font-semibold leading-tight flex-1', selectedRole === role ? 'text-gold' : 'text-gray-700')}>
                            {ROLE_LABELS[role]}
                          </span>
                          {selectedRole === role && <Check size={14} className="text-gold shrink-0" />}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setStep(2)}
                      disabled={serverDown}
                      className="btn-primary w-full py-3.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                      Continue <ChevronRight size={18} />
                    </button>
                  </motion.div>
                )}

                {/* Step 2 — Account details */}
                {step === 2 && (
                  <motion.form
                    key="step2"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3"
                  >
                    <Input label="Full Name *" placeholder="Fatima Khan"
                      {...register('fullName', { required: 'Full name is required', minLength: { value: 3, message: 'Enter your full name' } })}
                      error={errors.fullName?.message} />
                    <Input label="Email Address *" type="email" placeholder="fatima@email.com"
                      {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                      error={errors.email?.message} />
                    {/* Phone — live-formats to 0300-1234567 and accepts
                         +92 / 03001234567 / 0300 1234567 etc. The backend
                         rejects anything that doesn't normalize to
                         03XX-XXXXXXX, but our normalizePhone() handles
                         all common Pakistani formats before sending. */}
                    <Input label="Phone Number *" type="tel" placeholder="0300-1234567" inputMode="numeric"
                      {...register('phone', {
                        required: 'Phone is required',
                        onChange: (e) => setValue('phone', formatPhoneLive(e.target.value), { shouldValidate: false }),
                        validate: v => /^03\d{2}-?\d{7}$/.test(normalizePhone(v)) || 'Use a Pakistani mobile, e.g. 0300-1234567',
                      })}
                      error={errors.phone?.message} />
                    {/* CNIC — live-formats to 12345-1234567-1 as you type. */}
                    <Input label="CNIC * (12345-1234567-1)" placeholder="12345-1234567-1" inputMode="numeric" maxLength={15}
                      {...register('cnic', {
                        required: 'CNIC is required',
                        onChange: (e) => setValue('cnic', formatCnicLive(e.target.value), { shouldValidate: false }),
                        validate: v => /^\d{5}-\d{7}-\d{1}$/.test(normalizeCnic(v)) || 'Format: 12345-1234567-1',
                      })}
                      error={errors.cnic?.message} />

                    {/* Password with show/hide + strength meter */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Password * (min 8 chars)</label>
                      <div className="relative">
                        <input
                          type={showPw ? 'text' : 'password'} placeholder="••••••••"
                          {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' } })}
                          className={`input-field pr-11 ${errors.password ? 'border-red-400' : ''}`}
                        />
                        <button type="button" onClick={() => setShowPw(s => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-burg transition-colors"
                          aria-label={showPw ? 'Hide password' : 'Show password'} tabIndex={-1}>
                          {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {/* Strength meter */}
                      {pwValue && (
                        <div className="mt-1.5">
                          <div className="flex gap-1 h-1.5">
                            {[0,1,2,3].map(i => (
                              <div key={i} className={clsx('flex-1 rounded-full transition-all duration-300', i < pwScore.score ? pwScore.color : 'bg-gray-200')} />
                            ))}
                          </div>
                          <p className={clsx('text-[11px] font-semibold mt-1', pwScore.text)}>
                            Strength: {pwScore.label}
                          </p>
                        </div>
                      )}
                      {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
                    </div>

                    {/* Confirm password with show/hide + match validation */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Confirm Password *</label>
                      <div className="relative">
                        <input
                          type={showPw2 ? 'text' : 'password'} placeholder="••••••••"
                          {...register('confirm', {
                            required: 'Please confirm your password',
                            validate: v => v === pwValue || 'Passwords do not match',
                          })}
                          className={`input-field pr-11 ${errors.confirm ? 'border-red-400' : ''}`}
                        />
                        <button type="button" onClick={() => setShowPw2(s => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-burg transition-colors"
                          aria-label={showPw2 ? 'Hide password' : 'Show password'} tabIndex={-1}>
                          {showPw2 ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {errors.confirm && <p className="text-xs text-red-600">{errors.confirm.message}</p>}
                    </div>

                    <Select label="City" {...register('city')}>
                      <option value="">Select city</option>
                      {PAKISTANI_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </Select>

                    {/* Vendor-only business fields */}
                    {isVendor && (
                      <div className="bg-blush rounded-xl p-4 border border-blush-2 flex flex-col gap-3">
                        <p className="text-xs font-bold text-burg uppercase tracking-wide">🏢 Business Information</p>
                        <Input label="Business / Studio Name" placeholder="e.g. Royal Clicks Photography" {...register('businessName')} />
                        <Textarea label="Business Description" rows={2} placeholder="Describe your services…" {...register('businessDescription')} />
                        <div className="grid grid-cols-2 gap-3">
                          <Input label="Years of Experience" type="number" placeholder="e.g. 5" min="0" {...register('years')} />
                          <Input label="Starting Price (PKR)" type="number" placeholder="e.g. 50000" min="0" {...register('basePrice')} />
                        </div>
                      </div>
                    )}

                    {/* Terms & conditions checkbox (required) */}
                    <label className={`flex items-start gap-2.5 text-sm text-gray-600 cursor-pointer select-none mt-1 ${errors.agree ? 'text-red-600' : ''}`}>
                      <input type="checkbox" {...register('agree', { required: 'Please accept the terms to continue' })}
                        className="w-4 h-4 accent-burg rounded mt-0.5" />
                      <span className="leading-snug">
                        I agree to the <span className="text-burg font-semibold">Terms &amp; Conditions</span> and{' '}
                        <span className="text-burg font-semibold">Privacy Policy</span> of Mehfil Bithao.
                      </span>
                    </label>
                    {errors.agree && <p className="text-xs text-red-600 -mt-1">{errors.agree.message}</p>}

                    <div className="flex gap-3 mt-1">
                      <button type="button" onClick={backToStep1}
                        className="flex-1 py-3 border-2 border-burg text-burg rounded-xl font-semibold text-sm hover:bg-blush transition-all">← Back</button>
                      <button type="submit" disabled={loading || serverDown}
                        className="flex-[2] btn-primary py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                        {loading ? (
                          <><span className="w-4 h-4 border-2 border-burg/30 border-t-burg rounded-full animate-spin" /> Creating…</>
                        ) : (<><Sparkles size={16} /> Create My Account</>)}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Login link */}
              {step === 2 && (
                <p className="text-center text-sm text-gray-500 mt-5">
                  Already have an account?{' '}
                  <Link href={`/login${safeRedirect !== '/' ? `?redirect=${encodeURIComponent(safeRedirect)}` : ''}`}
                    className="text-burg font-bold underline hover:text-burg-ink">Login →</Link>
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
