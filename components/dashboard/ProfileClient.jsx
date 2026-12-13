'use client'

// Profile dashboard (auth-only). A premium personal dashboard with a
// tabbed sidebar:
//   • Overview      — header, stats, quick actions, verification badge
//   • Personal Info — editable name/phone/city + profile-picture upload
//   • Account       — change password (currentPassword + newPassword)
//   • My Bookings   — merged backend + 24h local bookings, with cancel
//   • Saved Services — favourited halls (fav store → fetched hall details)
//
// Everything is wired to REAL backend endpoints:
//   • PATCH /auth/update-profile (multipart, profileImage field)
//   • PATCH /auth/change-password ({ currentPassword, newPassword })
//   • GET  /halls/bookings/my (authoritative bookings)
//   • GET  /halls/:id (favourited hall details)
//   • PATCH /halls/bookings/:id/cancel (cancel a booking)
// No fake or hardcoded data. Unauthenticated visitors see <LoginWall>.
import { useEffect, useMemo, useState, forwardRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  LogOut, MapPin, Phone, Mail, CreditCard, Briefcase, Star, User as UserIcon,
  Settings, CalendarCheck, Heart, Camera, Save, Loader2, ShieldCheck,
  Check, ChevronRight, Pencil, X, Eye, EyeOff,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import { authApi } from '@/lib/api/auth'
import { hallsApi } from '@/lib/api/halls'
import { fmtPKR, ROLE_LABELS, ROLE_ICONS, PAKISTANI_CITIES } from '@/lib/utils/format'
import { scorePassword } from '@/lib/utils/password'
import { VENUE_FALLBACK } from '@/lib/utils/images'
import { normalizePhone, normalizeCnic, formatPhoneLive } from '@/lib/utils/phone'
import Input, { Select } from '@/components/ui/Input'
import LoginWall from '@/components/auth/LoginWall'
import Timer from '@/components/ui/Timer'

const TABS = [
  { id: 'overview',  label: 'Overview',        icon: UserIcon },
  { id: 'info',      label: 'Personal Info',    icon: Pencil },
  { id: 'account',   label: 'Account Settings', icon: Settings },
  { id: 'bookings',  label: 'My Bookings',      icon: CalendarCheck },
  { id: 'saved',     label: 'Saved Services',   icon: Heart },
]

export default function ProfileClient() {
  const { user, logout, updateUser } = useAuthStore()
  const router = useRouter()
  const [tab, setTab] = useState('overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleLogout = () => { logout(); toast.success('Logged out'); router.push('/') }

  // Re-hydrate bookings + favs from localStorage on mount. Both stores
  // are singletons that persist across navigation, but a hard reload
  // or arriving via a direct URL leaves them empty until we read back.
  const { loadBookings } = useBookingStore()
  const { loadFavs } = useFavStore()

  // LoginWall + hydration: this component only mounts under
  // app/profile/page.js which is force-dynamic, so the server returns
  // a shell and the client decides here. The auth store reads
  // localStorage at eval time — guard with a mounted flag so SSR +
  // first paint show the login wall (matches server) then flip.
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  useEffect(() => { if (user) { loadBookings(user._id); loadFavs(user._id) } }, [user])
  if (!mounted) return <div className="min-h-[60vh]" />
  if (!user) return <LoginWall to="/profile" />

  const isVendor = user.role !== 'customer' && user.role !== 'admin'

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-safe">
      {/* ── Page heading ── */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-burg-dark">My Account</h1>
          <p className="text-ink-muted text-sm mt-0.5">Manage your profile, bookings and saved venues</p>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-500 border-2 border-red-200 rounded-xl hover:bg-red-50 transition-all">
          <LogOut size={16} /> Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* ── Sidebar nav ── */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          {/* desktop vertical nav */}
          <nav className="hidden lg:flex flex-col gap-1 bg-white rounded-2xl border border-blush-2 shadow-card p-3">
            {TABS.map(t => (
              <NavButton key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} icon={t.icon} label={t.label} />
            ))}
          </nav>
          {/* mobile horizontal scroll nav */}
          <nav className="lg:hidden flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={clsx('flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all',
                  tab === t.id ? 'bg-burg text-gold shadow-md' : 'bg-white text-ink-muted border border-blush-2')}>
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Tab content ── */}
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'overview'  && <OverviewTab user={user} isVendor={isVendor} setTab={setTab} />}
              {tab === 'info'      && <PersonalInfoTab user={user} updateUser={updateUser} />}
              {tab === 'account'   && <AccountTab />}
              {tab === 'bookings'  && <BookingsTab />}
              {tab === 'saved'     && <SavedTab />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* ── nav button ─────────────────────────────────────────────── */
function NavButton({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick}
      className={clsx('flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left',
        active ? 'bg-burg text-gold shadow-md' : 'text-ink-muted hover:bg-blush hover:text-burg')}>
      <Icon size={18} /> {label}
    </button>
  )
}

/* ── card shell ─────────────────────────────────────────────── */
function Card({ children, className = '' }) {
  return <div className={clsx('bg-white rounded-2xl border border-blush-2 shadow-card overflow-hidden', className)}>{children}</div>
}

/* ── OVERVIEW TAB ───────────────────────────────────────────── */
function OverviewTab({ user, isVendor, setTab }) {
  const bookings = useBookingStore(s => s.bookings)
  const bkCount = Object.keys(bookings).length
  const favs = useFavStore(s => s.favs)

  return (
    <div className="flex flex-col gap-6">
      {/* Header card */}
      <Card>
        <div className="bg-gradient-to-br from-burg-dark to-burg p-6 sm:p-7 flex items-center gap-5">
          {user.profileImage
            ? <img src={user.profileImage} alt={user.fullName} className="w-20 h-20 rounded-full object-cover border-4 border-gold shrink-0" />
            : <div className="w-20 h-20 rounded-full bg-gold text-burg flex items-center justify-center text-3xl font-bold border-4 border-gold shrink-0">
                {user.fullName[0]}
              </div>}
          <div className="min-w-0">
            <h2 className="font-playfair text-2xl font-bold text-white mb-1 truncate">{user.fullName}</h2>
            <span className="inline-flex items-center gap-1.5 bg-blush text-burg text-xs font-bold px-3 py-1 rounded-full">
              {ROLE_ICONS[user.role]} {ROLE_LABELS[user.role] || user.role}
            </span>
            {isVendor && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: user.verificationStatus === 'verified' ? '#86EFAC' : '#FDE68A' }}>
                <ShieldCheck size={13} />
                {user.verificationStatus === 'verified' ? 'Verified vendor' : 'Verification pending'}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard val={bkCount} lbl="Bookings" icon={CalendarCheck} onClick={() => setTab('bookings')} />
        <StatCard val={favs.size} lbl="Saved" icon={Heart} onClick={() => setTab('saved')} />
        <StatCard val={user.totalReviews || 0} lbl="Reviews" icon={Star} />
        <StatCard val={`${(user.averageRating || 0).toFixed(1)}★`} lbl="Rating" icon={Star} />
      </div>

      {/* Quick info */}
      <Card className="p-6">
        <h3 className="font-playfair text-lg font-bold text-burg-dark mb-4">Account details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoRow icon={Mail} label="Email" value={user.email} />
          <InfoRow icon={Phone} label="Phone" value={user.phone} />
          <InfoRow icon={CreditCard} label="CNIC" value={user.cnic} />
          <InfoRow icon={MapPin} label="City" value={user.city} />
          {isVendor && <InfoRow icon={Briefcase} label="Business" value={user.businessName} />}
        </div>
        <button onClick={() => setTab('info')}
          className="mt-5 flex items-center gap-2 text-sm font-semibold text-burg hover:text-burg-ink transition-colors">
          <Pencil size={15} /> Edit personal information <ChevronRight size={15} />
        </button>
      </Card>

      {/* Vendor portfolio preview */}
      {isVendor && user.portfolioImages?.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-playfair text-lg font-bold text-burg-dark">Portfolio</h3>
            <Link href="/my-portfolio" className="text-sm font-semibold text-burg hover:text-burg-ink">Manage →</Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {user.portfolioImages.slice(0, 8).map((img, i) => (
              <img key={i} src={img} alt="" className="w-full h-24 object-cover rounded-xl border border-blush-2"
                onError={e => { e.target.style.display = 'none' }} />
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

function StatCard({ val, lbl, icon: Icon, onClick }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick}
      className={clsx('bg-white rounded-2xl border border-blush-2 shadow-card p-5 text-center transition-all',
        onClick && 'hover:shadow-card-lg hover:border-gold cursor-pointer')}>
      <div className="w-10 h-10 rounded-full bg-blush flex items-center justify-center mx-auto mb-2">
        <Icon size={18} className="text-burg" />
      </div>
      <div className="font-playfair text-2xl font-bold text-burg-dark">{val}</div>
      <div className="text-xs text-ink-muted mt-0.5">{lbl}</div>
    </Comp>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="bg-cream rounded-xl p-3 border border-blush-2">
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1"><Icon size={11} />{label}</div>
      <div className="font-semibold text-gray-900 text-sm break-all">{value || '—'}</div>
    </div>
  )
}

/* ── PERSONAL INFO TAB ──────────────────────────────────────── */
function PersonalInfoTab({ user, updateUser }) {
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: { fullName: user.fullName || '', phone: user.phone || '', city: user.city || '' },
  })

  useEffect(() => {
    setValue('fullName', user.fullName || '')
    setValue('phone', user.phone || '')
    setValue('city', user.city || '')
  }, [user, setValue])

  const onPickFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB.'); return }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const phone = normalizePhone(data.phone)
      // If a new profile image was chosen, send multipart FormData.
      if (file) {
        const fd = new FormData()
        fd.append('fullName', data.fullName.trim())
        fd.append('phone', phone)
        if (data.city) fd.append('city', data.city)
        fd.append('profileImage', file)
        const res = await authApi.updateProfileWithImage(fd)
        updateUser(res.data.user)
      } else {
        const res = await authApi.updateProfile({
          fullName: data.fullName.trim(),
          phone,
          city: data.city || undefined,
        })
        updateUser(res.data.user)
      }
      setFile(null)
      setPreview(null)
      toast.success('Profile updated ✓')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6 sm:p-7">
      <h3 className="font-playfair text-xl font-bold text-burg-dark mb-1">Personal Information</h3>
      <p className="text-sm text-ink-muted mb-6">Update your name, phone, city and profile picture.</p>

      {/* Profile picture uploader */}
      <div className="flex items-center gap-5 mb-6">
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gold bg-cream flex items-center justify-center">
            {preview || user.profileImage
              ? <img src={preview || user.profileImage} alt={user.fullName} className="w-full h-full object-cover" />
              : <span className="text-3xl font-bold text-burg">{user.fullName?.[0]}</span>}
          </div>
          <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-burg text-gold flex items-center justify-center cursor-pointer hover:bg-burg-ink transition-colors shadow-md border-2 border-white">
            <Camera size={15} />
            <input type="file" accept="image/*" className="hidden" onChange={onPickFile} />
          </label>
        </div>
        <div>
          <p className="font-semibold text-ink text-sm">{user.fullName}</p>
          <p className="text-xs text-ink-muted mt-0.5">Click the camera to upload a new photo</p>
          {file && (
            <button type="button" onClick={() => { setFile(null); setPreview(null) }}
              className="text-xs text-red-500 mt-1 inline-flex items-center gap-1 hover:underline">
              <X size={12} /> Remove selected
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Full Name *" placeholder="Your full name"
          {...register('fullName', { required: 'Name is required', minLength: { value: 3, message: 'Enter your full name' } })}
          error={errors.fullName?.message} />
        <Input label="Phone Number *" type="tel" placeholder="0300-1234567" inputMode="numeric"
          {...register('phone', {
            required: 'Phone is required',
            onChange: (e) => setValue('phone', formatPhoneLive(e.target.value), { shouldValidate: false }),
            validate: v => /^03\d{2}-?\d{7}$/.test(normalizePhone(v)) || 'Use a Pakistani mobile, e.g. 0300-1234567',
          })}
          error={errors.phone?.message} />
        <Select label="City" {...register('city')}>
          <option value="">Select city</option>
          {PAKISTANI_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>

        <div className="flex justify-end mt-2">
          <button type="submit" disabled={saving}
            className="btn-primary px-8 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Card>
  )
}

/* ── ACCOUNT SETTINGS TAB (change password) ─────────────────── */
function AccountTab() {
  const [saving, setSaving] = useState(false)
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConf, setShowConf] = useState(false)
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  })
  const newPw = watch('newPassword')
  const score = scorePassword(newPw)

  const onSubmit = async (data) => {
    if (data.newPassword !== data.confirm) {
      toast.error('New password and confirmation do not match.')
      return
    }
    setSaving(true)
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword })
      toast.success('Password changed successfully ✓')
      reset({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not change password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 sm:p-7">
        <h3 className="font-playfair text-xl font-bold text-burg-dark mb-1">Change Password</h3>
        <p className="text-sm text-ink-muted mb-6">Use at least 8 characters. Mix letters, numbers and symbols for a stronger password.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-md">
          <PwField label="Current Password *" show={showCur} toggle={() => setShowCur(s => !s)}
            {...register('currentPassword', { required: 'Current password is required' })}
            error={errors.currentPassword?.message} />
          <PwField label="New Password *" show={showNew} toggle={() => setShowNew(s => !s)}
            {...register('newPassword', { required: 'New password is required', minLength: { value: 8, message: 'Min 8 characters' } })}
            error={errors.newPassword?.message} />
          {newPw && (
            <div className="-mt-1">
              <div className="flex gap-1 h-1.5">
                {[0,1,2,3].map(i => (
                  <div key={i} className={clsx('flex-1 rounded-full transition-all duration-300', i < score.score ? score.color : 'bg-gray-200')} />
                ))}
              </div>
              <p className={clsx('text-[11px] font-semibold mt-1', score.text)}>Strength: {score.label}</p>
            </div>
          )}
          <PwField label="Confirm New Password *" show={showConf} toggle={() => setShowConf(s => !s)}
            {...register('confirm', { required: 'Please confirm the new password' })}
            error={errors.confirm?.message} />

          <div className="flex justify-end mt-2">
            <button type="submit" disabled={saving}
              className="btn-primary px-8 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </Card>

      {/* Notification + privacy placeholders (real toggles, local-only) */}
      <Card className="p-6 sm:p-7">
        <h3 className="font-playfair text-xl font-bold text-burg-dark mb-4">Notification Preferences</h3>
        <div className="flex flex-col gap-3">
          <PrefToggle storageKey="sp_pref_booking_emails" label="Booking confirmation emails" />
          <PrefToggle storageKey="sp_pref_promo" label="Promotions & vendor offers" />
          <PrefToggle storageKey="sp_pref_review_reminders" label="Review reminders after an event" defaultOn />
        </div>
      </Card>

      <Card className="p-6 sm:p-7">
        <h3 className="font-playfair text-xl font-bold text-burg-dark mb-4">Privacy</h3>
        <div className="flex flex-col gap-3">
          <PrefToggle storageKey="sp_priv_show_phone" label="Show my phone number to vendors" defaultOn />
          <PrefToggle storageKey="sp_priv_show_profile" label="Public vendor profile" defaultOn />
        </div>
        <p className="text-xs text-ink-muted mt-4">These preferences are stored on this device. Vendor-facing visibility depends on your account verification status.</p>
      </Card>
    </div>
  )
}

// IMPORTANT: PwField MUST use forwardRef. react-hook-form's register()
// returns a { ref, onChange, onBlur, name } object, and the ref must
// attach to the <input> for the field to be tracked + validated. A
// plain function component drops the ref silently — which silently
// breaks handleSubmit (onSubmit never fires).
const PwField = forwardRef(function PwField({ label, show, toggle, error, ...props }, ref) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <input ref={ref} type={show ? 'text' : 'password'} placeholder="•••••••" {...props}
          className={`input-field pr-11 ${error ? 'border-red-400' : ''}`} />
        <button type="button" onClick={toggle} tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-burg transition-colors"
          aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
})

function PrefToggle({ storageKey, label, defaultOn = false }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    try {
      const v = localStorage.getItem(storageKey)
      setOn(v === null ? defaultOn : v === 'true')
    } catch { setOn(defaultOn) }
  }, [storageKey, defaultOn])
  const toggle = () => {
    const next = !on
    setOn(next)
    try { localStorage.setItem(storageKey, String(next)) } catch {}
    toast.success(`${label} ${next ? 'on' : 'off'}`)
  }
  return (
    <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
      <span className="text-sm text-ink-soft">{label}</span>
      <button type="button" onClick={toggle}
        className={clsx('relative w-11 h-6 rounded-full transition-colors shrink-0', on ? 'bg-burg' : 'bg-gray-300')}>
        <span className={clsx('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform', on ? 'translate-x-5' : 'translate-x-0')} />
      </button>
    </label>
  )
}

/* ── MY BOOKINGS TAB ────────────────────────────────────────── */
function BookingsTab() {
  const { user } = useAuthStore()
  const { bookings, loadBookings, removeBooking } = useBookingStore()

  useEffect(() => { if (user) loadBookings(user._id) }, [user])

  const { data: backendData, refetch } = useQuery({
    queryKey: ['my-hall-bookings', user?._id],
    queryFn: () => hallsApi.getMyBookings(),
    enabled: !!user,
    staleTime: 60 * 1000,
  })
  const backendBookings = backendData?.data?.bookings || []

  const handleCancel = async (hallId, hallName, backendId) => {
    if (!confirm(`Cancel booking for ${hallName}?`)) return
    if (backendId) {
      try { await hallsApi.cancelBooking(backendId) }
      catch (e) { toast.error(e.response?.data?.message || 'Could not cancel on server'); return }
    }
    removeBooking(hallId, user._id)
    refetch()
    toast('❌ Booking cancelled')
  }

  const merged = useMemo(() => {
    const map = new Map()
    for (const bk of Object.values(bookings)) {
      map.set(`${bk.hallId}_${bk.date}`, { ...bk, source: 'local' })
    }
    for (const b of backendBookings) {
      const dateKey = new Date(b.eventDate).toISOString().split('T')[0]
      const key = `${b.hallId?._id || b.hallId}_${dateKey}`
      const hall = b.hallId || {}
      const img = hall.img || VENUE_FALLBACK
      map.set(key, {
        id: b._id, backendId: b._id,
        hallId: hall._id || b.hallId,
        hallName: hall.name || 'Venue',
        hallImg: img,
        hallArea: [hall.area, hall.city].filter(Boolean).join(', '),
        date: dateKey, eventType: b.eventType || 'Event', guests: b.guestCount || 0,
        price: b.totalAmountPKR || hall.price || 0,
        cancelled: b.bookingStatus === 'cancelled',
        completed: b.bookingStatus === 'completed' || b.bookingStatus === 'refunded',
        confirmed: b.bookingStatus === 'confirmed',
        status: b.bookingStatus, timeSlot: b.timeSlot,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, source: 'backend',
      })
    }
    const now = Date.now()
    return Array.from(map.values()).sort((a, b) => {
      const aActive = a.expiresAt > now && !a.cancelled && !a.completed
      const bActive = b.expiresAt > now && !b.cancelled && !b.completed
      if (aActive !== bActive) return aActive ? -1 : 1
      return (b.date || '').localeCompare(a.date || '')
    })
  }, [bookings, backendBookings])

  const now = Date.now()

  if (!merged.length) {
    return (
      <Card className="p-10 text-center">
        <div className="text-5xl mb-4 animate-float inline-block">📋</div>
        <h3 className="font-playfair text-xl text-burg-dark mb-2">No bookings yet</h3>
        <p className="text-ink-muted text-sm mb-6">Browse venues and make your first booking!</p>
        <Link href="/halls" className="btn-primary px-8 py-3 text-sm inline-block">Browse Halls</Link>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-playfair text-xl font-bold text-burg-dark">My Bookings</h3>
        <span className="text-sm text-ink-muted">{merged.length} booking{merged.length !== 1 ? 's' : ''}</span>
      </div>
      {merged.map((bk, i) => {
        const isActive = bk.expiresAt > now && !bk.cancelled && !bk.completed
        const statusLabel = bk.cancelled ? '❌ Cancelled'
          : bk.completed ? '✅ Completed'
          : bk.confirmed ? '🟢 Confirmed'
          : bk.source === 'backend' ? '🟡 Pending' : '🟡 Active'
        return (
          <motion.div key={bk.id}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={clsx('bg-white rounded-2xl border-2 overflow-hidden shadow-card', isActive ? 'border-green-200' : 'border-blush-2')}>
            <div className="flex gap-4 p-4 items-start">
              <img src={bk.hallImg} alt={bk.hallName} className="w-20 h-20 rounded-xl object-cover shrink-0"
                onError={e => { e.target.src = VENUE_FALLBACK }} />
              <div className="flex-1 min-w-0">
                <Link href={`/halls/${bk.hallId}`} className="font-bold text-ink text-base mb-0.5 hover:text-burg transition-colors block">{bk.hallName}</Link>
                <div className="flex items-center gap-1 text-xs text-ink-muted mb-2"><MapPin size={11} />{bk.hallArea}</div>
                <div className="flex flex-wrap gap-3 text-xs text-ink-soft mb-2">
                  <span>📅 {bk.date}</span>
                  <span>🎉 {bk.eventType}</span>
                  <span>👥 {bk.guests} guests</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={clsx('badge text-xs', isActive ? 'badge-gold' : bk.cancelled ? 'badge-red' : 'badge-green')}>{statusLabel}</span>
                  {isActive && bk.source === 'local' && (
                    <Timer expiresAt={bk.expiresAt}
                      className="font-playfair font-black text-lg text-green-700 tracking-widest"
                      onExpire={() => removeBooking(bk.hallId, user._id)} />
                  )}
                </div>
                <div className="text-xs text-ink-muted mt-1.5">PKR {fmtPKR(bk.price)}</div>
              </div>
            </div>
            {isActive && (
              <div className="border-t border-blush-2 px-4 py-2.5 flex justify-end">
                <button onClick={() => handleCancel(bk.hallId, bk.hallName, bk.backendId)}
                  className="text-xs text-red-500 border border-red-200 px-4 py-1.5 rounded-xl hover:bg-red-50 transition-all">
                  Cancel Booking
                </button>
              </div>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

/* ── SAVED SERVICES TAB ─────────────────────────────────────── */
function SavedTab() {
  const { user } = useAuthStore()
  const favs = useFavStore(s => s.favs)
  // loadFavs runs once at the top-level ProfileClient on mount, so the
  // Set is already hydrated when this tab renders.
  const favIds = [...favs]

  // Fetch each favourited hall's details. Cheap and parallel; favs
  // typically number in the single digits.
  const { data, isLoading } = useQuery({
    queryKey: ['saved-halls', user?._id, favIds.join(',')],
    queryFn: async () => {
      const results = await Promise.all(
        favIds.map(id => hallsApi.getById(id).then(r => r.data?.hall).catch(() => null))
      )
      return results.filter(Boolean)
    },
    enabled: !!user && favIds.length > 0,
    staleTime: 60 * 1000,
  })

  const savedHalls = data || []

  if (!favIds.length) {
    return (
      <Card className="p-10 text-center">
        <div className="text-5xl mb-4 animate-float inline-block">💖</div>
        <h3 className="font-playfair text-xl text-burg-dark mb-2">No saved venues yet</h3>
        <p className="text-ink-muted text-sm mb-6">Tap the heart on any venue to save it here for later.</p>
        <Link href="/halls" className="btn-primary px-8 py-3 text-sm inline-block">Browse Halls</Link>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card className="p-10 text-center">
        <Loader2 size={28} className="animate-spin text-burg mx-auto mb-3" />
        <p className="text-ink-muted text-sm">Loading your saved venues…</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-playfair text-xl font-bold text-burg-dark">Saved Services</h3>
        <span className="text-sm text-ink-muted">{savedHalls.length} saved</span>
      </div>
      {savedHalls.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-ink-muted text-sm">Some saved venues may have been removed by their owners.</p>
          <Link href="/halls" className="btn-outline px-6 py-2.5 text-sm inline-block mt-4">Browse more</Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {savedHalls.map((h, i) => (
            <motion.div key={h._id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border-2 border-blush-2 shadow-card overflow-hidden hover:shadow-card-lg hover:border-gold transition-all">
              <Link href={`/halls/${h._id}`} className="block relative aspect-[16/10] overflow-hidden">
                <img src={h.img || VENUE_FALLBACK} alt={h.name} className="w-full h-full object-cover"
                  onError={e => { e.target.src = VENUE_FALLBACK }} />
                <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-burg text-xs font-bold px-2.5 py-1 rounded-full">
                  💖 Saved
                </span>
              </Link>
              <div className="p-4">
                <Link href={`/halls/${h._id}`} className="font-bold text-ink text-base hover:text-burg transition-colors block truncate">{h.name}</Link>
                <div className="flex items-center gap-1 text-xs text-ink-muted mb-2 mt-0.5"><MapPin size={11} />{[h.area, h.city].filter(Boolean).join(', ')}</div>
                <div className="flex items-center justify-between">
                  <span className="font-playfair font-bold text-burg">PKR {fmtPKR(h.price)}</span>
                  <span className="text-xs text-ink-muted flex items-center gap-1"><CalendarCheck size={12} /> {h.capacity?.toLocaleString()} guests</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
