'use client'

// Client half of the hall detail page. Receives the hall as a prop
// (already fetched server-side) and owns the interactive behaviour:
// gallery image switcher, favourite toggle, share, booking modal,
// success modal. Opens the auth modal via the shared useAuthModals
// store when a logged-out user tries to favourite or book.
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Phone, MapPin, Users, Star, CalendarCheck, Check, Heart, Share2, ShieldCheck } from 'lucide-react'
import { fmtPKR, stars, TYPE_LABELS } from '@/lib/utils/format'
import { VENUE_IMAGES, VENUE_FALLBACK } from '@/lib/utils/images'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import BookingModal from '@/components/booking/BookingModal'
import SuccessModal from '@/components/booking/SuccessModal'
import toast from 'react-hot-toast'

export default function HallDetailClient({ hall }) {
  const router = useRouter()
  const { user } = useAuthStore()
  const { isBooked, getBooking, removeBooking } = useBookingStore()
  const { isFav, toggle } = useFavStore()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [successBk, setSuccessBk] = useState(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [activeImg, setActiveImg] = useState(0)

  const booked = isBooked(hall._id)
  const booking = getBooking(hall._id)
  const fav = isFav(hall._id)
  // Build the gallery from the hero + extras, deduped so the hero
  // never appears twice even if an older DB hall still has it in
  // its images[] array. Limits to 4 thumbnails for the grid.
  const gallery = Array.from(
    new Set([hall.img, ...(hall.images || [])].filter(Boolean))
  ).slice(0, 4)

  const handleFav = () => {
    if (!user) {
      toast('Please log in or create an account to save favourites.', { icon: '🔐' })
      router.push(`/login?redirect=${encodeURIComponent(`/halls/${hall._id}`)}`)
      return
    }
    const added = toggle(hall._id, user._id)
    toast(added ? '❤️ Saved to favourites!' : '🤍 Removed from favourites')
  }

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: hall.name, url }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(url)
      toast.success('Link copied!')
    }
  }

  const handleBook = () => {
    if (!user) {
      toast('Please log in or create an account to book this hall.', { icon: '🔐' })
      router.push(`/login?redirect=${encodeURIComponent(`/halls/${hall._id}`)}`)
      return
    }
    setBookingOpen(true)
  }

  const handleSuccess = (bk) => {
    setSuccessBk({ ...bk, hallName: hall.name, date: bk.date })
    setBookingOpen(false)
    setTimeout(() => setShowSuccess(true), 200)
  }

  return (
    <div className="pb-safe">
      {/* Breadcrumb / back */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-burg transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      {/* Gallery */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-3">
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-3xl overflow-hidden aspect-[16/10] md:aspect-[16/9] shadow-card">
            {/* Main image follows the selected thumbnail: clicking a
                thumbnail sets activeImg, and we render gallery[activeImg]
                here so the big picture actually changes — the old code
                hardcoded hall.img so the thumbnails did nothing. Falls
                back to hall.img when the gallery is empty. */}
            <img src={gallery[activeImg] || hall.img} alt={hall.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = VENUE_IMAGES[hall.type] || VENUE_FALLBACK }} />
            <div className="absolute top-3 left-3 flex gap-2">
              {hall.verified && (
                <span className="badge badge-verified"><ShieldCheck size={11} /> Verified</span>
              )}
              <span className="badge bg-burg-ink/70 text-gold-light backdrop-blur-sm">{TYPE_LABELS[hall.type] || hall.type}</span>
            </div>
            <div className="absolute top-3 right-3 flex gap-2">
              <button onClick={handleFav} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${fav ? 'bg-burg text-white' : 'bg-white/90 text-burg hover:scale-105'}`} aria-label="Save">
                <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
              </button>
              <button onClick={handleShare} className="w-10 h-10 rounded-full bg-white/90 text-burg flex items-center justify-center hover:scale-105 transition-transform" aria-label="Share">
                <Share2 size={17} />
              </button>
            </div>
            <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-burg-ink/90 to-transparent">
              <div className="text-gold-light text-xs font-semibold uppercase tracking-wide mb-1">{hall.area} · {hall.city}</div>
              <h1 className="font-playfair text-white text-2xl sm:text-3xl font-bold text-shadow">{hall.name}</h1>
            </div>
          </motion.div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 md:grid-cols-2 gap-2">
            {gallery.slice(0, 4).map((g, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className={`relative rounded-2xl overflow-hidden aspect-[4/3] transition-all ${activeImg === i ? 'ring-2 ring-gold' : 'opacity-70 hover:opacity-100'}`}>
                <img src={g} alt="" loading="lazy" className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = VENUE_IMAGES[hall.type] || VENUE_FALLBACK }} />
              </button>
            ))}
            {gallery.length === 0 && (
              <div className="col-span-4 md:col-span-2 flex items-center justify-center rounded-2xl bg-cream border-2 border-dashed border-blush-2 aspect-[4/3] text-ink-muted text-xs">
                No additional photos
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        {/* Left column */}
        <div>
          {/* Address */}
          <div className="flex items-start gap-2 bg-blush/60 rounded-2xl p-3.5 text-burg text-sm mb-6 border border-blush-2">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            <span>{hall.fullLocation}</span>
          </div>

          {/* Active booking */}
          {booked && booking && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">✓</div>
              <div className="flex-1">
                <p className="text-green-800 font-semibold text-sm">You have an active booking!</p>
                <p className="text-green-700 text-xs mt-0.5">Booking window closes in {new Date(booking.expiresAt).toLocaleString()}</p>
              </div>
            </div>
          )}

          {/* Quick stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <Stat icon={Users} label="Guest Capacity" val={`Up to ${hall.capacity.toLocaleString()}`} />
            <Stat icon={Star} label="Rating" val={`${hall.rating} / 5`} sub={`${hall.reviews || 0} reviews`} />
            <Stat icon={CalendarCheck} label="Starting Price" val={`PKR ${fmtPKR(hall.price)}`} sub="per event" />
            <Stat icon={MapPin} label="Location" val={hall.area} sub={hall.city} />
          </div>

          {/* Description */}
          <h2 className="font-playfair text-xl font-bold text-burg-dark mb-3">About this venue</h2>
          <p className="text-ink-soft leading-relaxed mb-8">{hall.desc}</p>

          {/* Amenities */}
          <h2 className="font-playfair text-xl font-bold text-burg-dark mb-3">Amenities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-8">
            {(hall.amenities || []).map((a) => (
              <div key={a} className="flex items-center gap-2 bg-white border border-blush-2 rounded-xl px-3.5 py-2.5 text-sm text-ink">
                <span className="w-6 h-6 rounded-full bg-sage-soft flex items-center justify-center shrink-0">
                  <Check size={13} className="text-sage" />
                </span>
                {a}
              </div>
            ))}
            {(!hall.amenities || hall.amenities.length === 0) && (
              <p className="text-ink-muted text-sm">No amenities listed.</p>
            )}
          </div>
        </div>

        {/* Right column — sticky booking card */}
        <div>
          <div className="lg:sticky lg:top-20 card-soft p-5">
            <div className="text-xs text-ink-muted uppercase tracking-wide mb-1">Starting from</div>
            <div className="font-playfair text-3xl font-bold text-burg mb-1">PKR {fmtPKR(hall.price)}</div>
            <div className="text-xs text-ink-muted mb-5">per event · up to {hall.capacity.toLocaleString()} guests</div>

            <div className="flex items-center gap-1.5 mb-5">
              <span className="text-gold text-sm">{stars(hall.rating)}</span>
              <span className="font-semibold text-sm text-ink">{hall.rating}</span>
              <span className="text-ink-muted text-xs">({hall.reviews || 0} reviews)</span>
            </div>

            <button
              onClick={handleBook}
              disabled={booked}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all mb-3 ${booked ? 'bg-green-100 text-green-800 cursor-default' : 'btn-gold'}`}
            >
              {booked ? '✓ You have a booking here' : '🎊 Book This Venue'}
            </button>

            <a href={`tel:${hall.phone}`} className="w-full btn-outline py-3.5 text-sm flex items-center justify-center gap-2">
              <Phone size={16} /> {hall.phone || 'Call for details'}
            </a>

            <div className="mt-5 pt-5 border-t border-blush-2 space-y-2 text-xs text-ink-muted">
              <div className="flex items-center gap-2"><ShieldCheck size={13} className="text-sage" /> {hall.verified ? 'Verified by Mehfil Bithao' : 'Pending verification'}</div>
              <div className="flex items-center gap-2"><CalendarCheck size={13} className="text-sage" /> 24-hour free booking hold</div>
              <div className="flex items-center gap-2"><Heart size={13} className="text-sage" /> Save & compare favourites</div>
            </div>
          </div>
        </div>
      </div>

      <BookingModal hall={hall} open={bookingOpen} onClose={() => setBookingOpen(false)} onSuccess={handleSuccess} />
      <SuccessModal booking={successBk} hall={hall} open={showSuccess} onClose={() => setShowSuccess(false)} />
    </div>
  )
}

function Stat({ icon: Icon, label, val, sub }) {
  return (
    <div className="bg-white rounded-2xl border border-blush-2 p-3.5">
      <div className="flex items-center gap-1.5 text-ink-muted text-[11px] uppercase tracking-wide mb-1.5">
        <Icon size={12} /> {label}
      </div>
      <div className="font-bold text-ink text-sm leading-tight">{val}</div>
      {sub && <div className="text-ink-muted text-[11px] mt-0.5">{sub}</div>}
    </div>
  )
}
