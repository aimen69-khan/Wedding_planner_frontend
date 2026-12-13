'use client'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Heart, MapPin, Users, ShieldCheck } from 'lucide-react'
import { fmtPKR, stars, shortLoc, TYPE_LABELS } from '@/lib/utils/format'
import { VENUE_IMAGES, VENUE_FALLBACK } from '@/lib/utils/images'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'
import Timer from '../ui/Timer'
import toast from 'react-hot-toast'

// Hall card for the listing grid. Clicking the card navigates to the
// venue's own detail page (/halls/:id) instead of opening a modal,
// per the "one dynamic page for every hall" requirement. The
// favourite + booked-overlay behaviours are kept.
export default function HallCard({ hall, index = 0, budget }) {
  const router = useRouter()
  const navigate = router.push
  const { user } = useAuthStore()
  const { isBooked, getBooking, removeBooking } = useBookingStore()
  const { isFav, toggle } = useFavStore()
  const booked = isBooked(hall._id)
  const booking = getBooking(hall._id)
  const fav = isFav(hall._id)
  const fitsB = budget && hall.price <= budget

  const handleFav = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) { toast.error('Please login to save favourites'); return }
    const added = toggle(hall._id, user._id)
    toast(added ? '❤️ Saved to favourites!' : '🤍 Removed from favourites')
  }

  const go = () => navigate(`/halls/${hall._id}`)

  return (
    <motion.div
      className={`card cursor-pointer group ${booked ? 'ring-2 ring-green-400' : ''}`}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.45 }}
      onClick={go}
      layout
    >
      {/* Image */}
      <div className="relative h-48 sm:h-52 overflow-hidden">
        <img
          src={hall.img} alt={hall.name} loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={e => { e.target.src = VENUE_IMAGES[hall.type] || VENUE_FALLBACK }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-burg-ink/40 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hall.verified && (
            <span className="badge badge-verified"><ShieldCheck size={11} /> Verified</span>
          )}
          <span className="badge bg-burg-ink/75 text-gold-light backdrop-blur-sm">{TYPE_LABELS[hall.type] || hall.type}</span>
        </div>
        {fitsB && (
          <div className="absolute bottom-3 left-3">
            <span className="badge badge-green">✓ Fits Budget</span>
          </div>
        )}

        {/* Fav button */}
        <button
          onClick={handleFav}
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
          style={{ background: fav ? '#5B1A2E' : 'rgba(255,255,255,0.9)', color: fav ? '#fff' : '#5C4A52' }}
          aria-label="Save to favourites"
        >
          <Heart size={17} fill={fav ? 'currentColor' : 'none'} />
        </button>

        {/* Booked overlay */}
        {booked && booking && (
          <div className="absolute inset-0 bg-burg-ink/85 flex flex-col items-center justify-center gap-2 text-white">
            <span className="text-4xl animate-bounce-in">✅</span>
            <span className="font-bold text-base">Booked!</span>
            <Timer
              expiresAt={booking.expiresAt}
              className="font-playfair font-black text-2xl text-gold-light tracking-widest"
              onExpire={() => removeBooking(hall._id, user?._id)}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="text-[11px] text-gold-dark font-bold tracking-wide mb-1 uppercase">
          📍 {hall.area} · {hall.city}
        </div>
        <h3 className="font-playfair text-lg font-semibold text-ink mb-1 group-hover:text-burg transition-colors line-clamp-1">{hall.name}</h3>
        <div className="flex items-center gap-1 text-ink-muted text-xs mb-2">
          <MapPin size={12} />
          <span className="line-clamp-1">{shortLoc(hall.fullLocation)}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted mb-2 flex-wrap">
          <span className="flex items-center gap-1"><Users size={11} /> Up to {hall.capacity.toLocaleString()}</span>
          {(hall.amenities || []).length > 0 && <span>{hall.amenities.slice(0, 2).join(' · ')}</span>}
        </div>
        <div className="flex items-center gap-1.5 text-sm font-semibold mb-3">
          <span className="text-gold text-xs">{stars(hall.rating)}</span>
          <span className="text-ink">{hall.rating}</span>
          <span className="text-ink-muted font-normal text-xs">({hall.reviews || 0})</span>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-blush-2">
          <div>
            <div className="font-playfair text-lg font-bold text-burg">PKR {fmtPKR(hall.price)}</div>
            <div className="text-[11px] text-ink-muted">per event</div>
          </div>
          {!booked && (
            <button
              onClick={(e) => { e.stopPropagation(); go() }}
              className="btn-primary text-sm py-2 px-4"
            >
              View →
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
