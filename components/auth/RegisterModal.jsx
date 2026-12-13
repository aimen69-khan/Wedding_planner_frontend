'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Modal, { ModalHeader } from '../ui/Modal'
import Input, { Select, Textarea } from '../ui/Input'
import { authApi } from '@/lib/api/auth'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import { ROLE_ICONS, ROLE_LABELS, PAKISTANI_CITIES } from '@/lib/utils/format'
import clsx from 'clsx'

const CUSTOMER_ROLES = ['customer']
const ALL_ROLES = Object.keys(ROLE_LABELS)

export default function RegisterModal({ open, onClose, onSwitchLogin }) {
  const { setAuth } = useAuthStore()
  const { loadBookings } = useBookingStore()
  const { loadFavs } = useFavStore()
  const [step, setStep] = useState(1)
  const [selectedRole, setSelectedRole] = useState('customer')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors }, setError, reset } = useForm()
  const isVendor = !CUSTOMER_ROLES.includes(selectedRole)
  // Top-level error banner — surfaces the *real* backend message
  // (duplicate email/phone/CNIC, network failure, backend down,
  // password too short) instead of burying everything under the
  // CNIC field, which made every failure look the same.
  const [formError, setFormError] = useState('')

  const handleClose = () => { setStep(1); setSelectedRole('customer'); reset(); setFormError(''); onClose() }

  // Pull the human-readable message out of any axios/network error
  // the backend returns. Falls back to a clear "couldn't reach
  // server" message when the request never reached the API (backend
  // down, wrong port, proxy misconfigured) — the old code showed a
  // useless "Registration failed" in that case.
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
    setLoading(true)
    setFormError('')
    try {
      const payload = {
        fullName: `${data.firstName} ${data.lastName}`,
        email: data.email.trim(), phone: data.phone.trim(), cnic: data.cnic.trim(),
        password: data.password, role: selectedRole,
        city: data.city || 'Karachi',
      }
      if (isVendor) {
        payload.businessName        = data.businessName || payload.fullName
        payload.businessDescription = data.businessDescription || ''
        payload.yearsOfExperience   = data.years || '0'
        payload.basePrice           = data.basePrice || '0'
      }
      const res = await authApi.register(payload)
      setAuth(res.data.user, res.data.accessToken)
      loadBookings(res.data.user._id)
      loadFavs(res.data.user._id)
      handleClose()
      toast.success(`Welcome to Mehfil Bithao, ${data.firstName}! 🎉`, { duration: 4000 })
    } catch(e) {
      const msg = extractErr(e)
      setFormError(msg)
      // Map the backend's duplicate-field message back onto the
      // right input so the user sees the red border on the field
      // that actually needs fixing (not always CNIC).
      const lower = msg.toLowerCase()
      if (lower.includes('email'))     setError('email',  { message: msg })
      else if (lower.includes('phone')) setError('phone',  { message: msg })
      else if (lower.includes('cnic'))  setError('cnic',   { message: msg })
      else if (lower.includes('password')) setError('password', { message: msg })
    }
    setLoading(false)
  }

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-xl">
      <ModalHeader title="Create Your Account 🌸" subtitle="Join Pakistan's all-in-one wedding platform" onClose={handleClose} />

      <div className="p-7">
        {/* Step 1 — Role */}
        {step === 1 && (
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">I am joining as *</p>
            <div className="grid grid-cols-2 gap-2.5 mb-6 max-h-72 overflow-y-auto pr-1 scrollbar-hide">
              {ALL_ROLES.map(role => (
                <button
                  key={role} type="button"
                  onClick={() => setSelectedRole(role)}
                  className={clsx(
                    'flex items-center gap-3 p-3 border-2 rounded-xl transition-all duration-150 text-left',
                    selectedRole === role
                      ? 'border-burg bg-burg text-gold'
                      : 'border-blush-2 hover:border-burg hover:bg-blush'
                  )}
                >
                  <span className="text-xl shrink-0">{ROLE_ICONS[role]}</span>
                  <span className={clsx('text-xs font-semibold leading-tight', selectedRole === role ? 'text-gold' : 'text-gray-700')}>
                    {ROLE_LABELS[role]}
                  </span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="btn-primary w-full py-3.5">Continue →</button>
          </div>
        )}

        {/* Step 2 — Personal details */}
        {step === 2 && (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
            {/* Top-level error banner — shows the REAL backend message
                (duplicate email/phone/CNIC, backend down, password too
                short) instead of every failure looking the same. */}
            {formError && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2">
                <span className="text-base shrink-0">⚠️</span>
                <span className="leading-snug">{formError}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Input label="First Name *" placeholder="Fatima" {...register('firstName', { required: true })} error={errors.firstName && 'Required'} />
              <Input label="Last Name *" placeholder="Khan" {...register('lastName', { required: true })} error={errors.lastName && 'Required'} />
            </div>
            <Input label="Email Address *" type="email" placeholder="fatima@email.com"
              {...register('email', { required: true, pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
              error={errors.email?.message || (errors.email && 'Required')} />
            <Input label="Phone Number *" type="tel" placeholder="0300-1234567"
              {...register('phone', {
                required: 'Phone is required',
                pattern: { value: /^03\d{2}-?\d{7}$/, message: 'Use format 0300-1234567 (Pakistani mobile)' },
              })}
              error={errors.phone?.message} />
            <Input label="CNIC * (12345-1234567-1)" placeholder="12345-1234567-1" maxLength={15}
              {...register('cnic', { required: true, pattern: { value: /^\d{5}-\d{7}-\d{1}$/, message: 'Format: 12345-1234567-1' } })}
              error={errors.cnic?.message} />
            <Input label="Password * (min 8 chars)" type="password" placeholder="••••••••"
              {...register('password', { required: true, minLength: { value: 8, message: 'Min 8 characters' } })}
              error={errors.password?.message} />
            <Select label="City" {...register('city')}>
              <option value="">Select city</option>
              {PAKISTANI_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </Select>

            {/* Vendor fields */}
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

            <div className="flex gap-3 mt-1">
              <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 border-2 border-burg text-burg rounded-xl font-semibold text-sm hover:bg-blush transition-all">← Back</button>
              <button type="submit" disabled={loading} className="flex-[2] btn-primary py-3 text-sm">{loading ? 'Creating…' : '🎉 Create My Account'}</button>
            </div>
            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchLogin} className="text-burg font-bold underline">Login →</button>
            </p>
          </form>
        )}
      </div>
    </Modal>
  )
}
