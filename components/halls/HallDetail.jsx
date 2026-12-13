'use client'
import { motion } from 'framer-motion'
import { X, Phone, MapPin, Users, Star, CalendarCheck } from 'lucide-react'
import { fmtPKR, stars, timeLeft } from '@/lib/utils/format'
import { useAuthStore, useBookingStore } from '@/lib/store/useAuthStore'
import Modal, { ModalHeader } from '../ui/Modal'
import Timer from '../ui/Timer'
import Badge from '../ui/Badge'

export default function HallDetail({ hall, open, onClose, onBook }) {
  const { user } = useAuthStore()
  const { isBooked, getBooking } = useBookingStore()
  if (!hall) return null
  const booked  = isBooked(hall._id)
  const booking = getBooking(hall._id)

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-2xl">
      {/* Image */}
      <div className="relative h-64 overflow-hidden">
        <img src={hall.img} alt={hall.name} className="w-full h-full object-cover transition-transform duration-[6s] hover:scale-105"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 hover:rotate-90 transition-all">
          <X size={16} />
        </button>
        <div className="absolute bottom-4 left-5 text-white">
          <h2 className="font-playfair text-2xl font-bold leading-tight text-shadow">{hall.name}</h2>
          <p className="text-sm opacity-85 mt-1 flex items-center gap-1.5">
            <MapPin size={13} /> {hall.area} · {hall.type}
          </p>
        </div>
      </div>

      <div className="p-6">
        {/* Address */}
        <div className="flex items-start gap-2 bg-blush rounded-xl p-3 text-burg text-sm mb-4 border border-blush-2">
          <MapPin size={15} className="mt-0.5 shrink-0" /><span>{hall.fullLocation}</span>
        </div>

        {/* Active booking info */}
        {booked && booking && (
          <div className="flex items-center gap-4 bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
            <div>
              <p className="text-green-800 font-semibold text-sm">✅ You have an active booking!</p>
              <p className="text-green-700 text-xs mt-0.5">Booking window closes in:</p>
            </div>
            <Timer expiresAt={booking.expiresAt} className="font-playfair font-black text-2xl text-green-700 tracking-widest ml-auto" />
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[
            { label: 'Starting Price', val: `PKR ${fmtPKR(hall.price)}` },
            { label: 'Guest Capacity', val: `Up to ${hall.capacity.toLocaleString()}` },
            { label: 'Rating',         val: `${stars(hall.rating)} ${hall.rating}/5` },
            { label: 'Reviews',        val: `${hall.reviews || 0} reviews` },
          ].map(s => (
            <div key={s.label} className="bg-cream rounded-xl p-3 border border-blush-2 hover:border-gold transition-colors">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{s.label}</div>
              <div className="font-bold text-gray-900 text-sm">{s.val}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{hall.desc}</p>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(hall.amenities || []).map(a => (
            <span key={a} className="px-3 py-1 bg-blush rounded-full text-xs text-burg font-medium">{a}</span>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            disabled={booked}
            onClick={() => onBook(hall)}
            className={`flex-1 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${booked ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'btn-primary'}`}
          >
            {booked ? '✅ Already Booked' : '🎊 Book This Hall'}
          </button>
          <button
            onClick={() => window.open(`tel:${hall.phone}`)}
            className="px-5 py-3.5 border-2 border-burg text-burg font-semibold rounded-xl hover:bg-burg hover:text-gold transition-all text-sm whitespace-nowrap"
          >
            📞 {hall.phone || 'Call Now'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
