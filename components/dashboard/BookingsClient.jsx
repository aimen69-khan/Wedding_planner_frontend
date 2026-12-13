'use client'

// Bookings page (auth-only). Lists the user's bookings from TWO
// sources and merges them so the customer always sees a complete
// picture:
//   1. Backend bookings (GET /bookings/my) — the authoritative,
//      server-side record created when a booking is submitted. These
//      carry the real status (pending / confirmed / completed /
//      cancelled) set by the vendor.
//   2. Local 24-hour-window bookings (zustand + localStorage) — a
//      client-side "soft hold" the BookingModal writes so the user
//      sees an immediate active card with a countdown right after
//      booking, even before the vendor responds.
//
// Backend bookings take precedence on key collisions (by hall id +
// event date). Unauthenticated visitors are redirected to /login via
// <LoginWall> instead of the old "Login Required" placeholder.
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { CalendarCheck, MapPin, Users } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore, useBookingStore } from '@/lib/store/useAuthStore'
import { fmtPKR } from '@/lib/utils/format'
import { VENUE_FALLBACK } from '@/lib/utils/images'
import { hallsApi } from '@/lib/api/halls'
import Timer from '@/components/ui/Timer'
import LoginWall from '@/components/auth/LoginWall'
import toast from 'react-hot-toast'

export default function BookingsClient() {
  const { user } = useAuthStore()
  const { bookings, loadBookings, removeBooking } = useBookingStore()

  useEffect(() => { if (user) loadBookings(user._id) }, [user])

  // Fetch the authoritative backend hall bookings (the dedicated
  // /halls/bookings/my endpoint). Refetch every 60s so a venue's
  // "confirmed" status shows up without a manual refresh. The route
  // is protected server-side (protect), so an unauthenticated
  // request is rejected with 401 — and the LoginWall redirect fires
  // before we'd ever call it anyway.
  const { data: backendData, refetch } = useQuery({
    queryKey: ['my-hall-bookings', user?._id],
    queryFn: () => hallsApi.getMyBookings(),
    enabled: !!user,
    staleTime: 60 * 1000,
  })
  const backendBookings = backendData?.data?.bookings || []

  const handleCancel = async (hallId, hallName, backendId) => {
    if (!confirm(`Cancel booking for ${hallName}?`)) return
    // Cancel on the backend if this is a real (server-side) booking.
    if (backendId) {
      try { await hallsApi.cancelBooking(backendId) }
      catch (e) { toast.error(e.response?.data?.message || 'Could not cancel on server'); return }
    }
    removeBooking(hallId, user._id)
    refetch()
    toast('❌ Booking cancelled')
  }

  // Merge local 24h-window bookings with backend hall bookings. Backend
  // bookings are authoritative and win on key collisions.
  const merged = useMemo(() => {
    const map = new Map()
    // local first (so backend overrides it on the same key)
    for (const bk of Object.values(bookings)) {
      map.set(`${bk.hallId}_${bk.date}`, { ...bk, source: 'local' })
    }
    for (const b of backendBookings) {
      const dateKey = new Date(b.eventDate).toISOString().split('T')[0]
      const key = `${b.hallId?._id || b.hallId}_${dateKey}`
      const hall = b.hallId || {}
      const img = hall.img || VENUE_FALLBACK
      const isCancelled = b.bookingStatus === 'cancelled'
      const isCompleted  = b.bookingStatus === 'completed' || b.bookingStatus === 'refunded'
      const isConfirmed  = b.bookingStatus === 'confirmed'
      map.set(key, {
        id: b._id,
        backendId: b._id,
        hallId: hall._id || b.hallId,
        hallName: hall.name || 'Venue',
        hallImg: img,
        hallArea: [hall.area, hall.city].filter(Boolean).join(', '),
        date: dateKey,
        eventType: b.eventType || 'Event',
        guests: b.guestCount || 0,
        price: b.totalAmountPKR || hall.price || 0,
        cancelled: isCancelled,
        completed: isCompleted,
        confirmed: isConfirmed,
        status: b.bookingStatus,
        timeSlot: b.timeSlot,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        source: 'backend',
      })
    }
    // Sort: active first, then by date desc.
    const now = Date.now()
    return Array.from(map.values()).sort((a, b) => {
      const aActive = a.expiresAt > now && !a.cancelled && !a.completed
      const bActive = b.expiresAt > now && !b.cancelled && !b.completed
      if (aActive !== bActive) return aActive ? -1 : 1
      return (b.date || '').localeCompare(a.date || '')
    })
  }, [bookings, backendBookings])

  const bkList = merged
  const now = Date.now()

  if (!user) return <LoginWall to="/bookings" />

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-safe">
      <div className="mb-7">
        <h1 className="section-title mb-1">My Bookings 📋</h1>
        <p className="text-ink-muted text-sm">{bkList.length} booking{bkList.length !== 1 ? 's' : ''}</p>
      </div>

      {!bkList.length ? (
        <div className="text-center py-20 text-ink-muted">
          <div className="text-5xl mb-4 animate-float inline-block">📋</div>
          <h3 className="font-playfair text-xl text-ink mb-2">No bookings yet</h3>
          <p className="mb-6">Browse venues and make your first booking!</p>
          <Link href="/halls" className="btn-primary px-8 py-3">Browse Halls</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {bkList.map((bk, i) => {
            const isActive = bk.expiresAt > now && !bk.cancelled && !bk.completed
            const statusLabel = bk.cancelled ? '❌ Cancelled'
              : bk.completed ? '✅ Completed'
              : bk.confirmed ? '🟢 Confirmed'
              : bk.source === 'backend' ? '🟡 Pending'
              : '🟡 Active'
            return (
              <motion.div key={bk.id} className={`bg-white rounded-2xl border-2 overflow-hidden shadow-card ${isActive ? 'border-green-200' : 'border-blush-2'}`}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <div className="flex gap-4 p-4 items-start">
                  <img src={bk.hallImg} alt={bk.hallName} className="w-20 h-20 rounded-xl object-cover shrink-0"
                    onError={e => { e.target.src = VENUE_FALLBACK }} />
                  <div className="flex-1 min-w-0">
                    <Link href={`/halls/${bk.hallId}`} className="font-bold text-ink text-base mb-0.5 hover:text-burg transition-colors block">{bk.hallName}</Link>
                    <div className="flex items-center gap-1 text-xs text-ink-muted mb-2"><MapPin size={11} />{bk.hallArea}</div>
                    <div className="flex flex-wrap gap-3 text-xs text-ink-soft mb-2">
                      <span>📅 {bk.date}</span>
                      <span>🎉 {bk.eventType}</span>
                      <span className="flex items-center gap-1"><Users size={11} />{bk.guests} guests</span>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className={`badge text-xs ${isActive ? 'badge-gold' : bk.cancelled ? 'badge-red' : 'badge-green'}`}>
                        {statusLabel}
                      </span>
                      {/* The 24-hour countdown timer only makes sense for
                          the local soft-hold bookings, not server-side
                          bookings whose status is managed by the vendor. */}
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
      )}
    </div>
  )
}
