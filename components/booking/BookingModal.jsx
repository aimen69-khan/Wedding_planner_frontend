'use client'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Modal, { ModalHeader } from '../ui/Modal'
import Input, { Select, Textarea } from '../ui/Input'
import { fmtPKR } from '@/lib/utils/format'
import { VENUE_IMAGES, VENUE_FALLBACK } from '@/lib/utils/images'
import { useAuthStore, useBookingStore } from '@/lib/store/useAuthStore'
import { hallsApi } from '@/lib/api/halls'
import MonthCalendar from './MonthCalendar'

const EVENT_TYPES = ['Baraat','Walima','Mehndi','Mayun','Dholki','Nikah','Engagement','Reception']
const TIME_SLOTS  = [{ value: 'fullday', label: 'Full Day' }, { value: 'lunch', label: 'Lunch' }, { value: 'dinner', label: 'Dinner' }, { value: 'evening', label: 'Evening' }]
const BK_WINDOW   = 24 * 60 * 60 * 1000

export default function BookingModal({ hall, open, onClose, onSuccess }) {
  const { user } = useAuthStore()
  const { addBooking } = useBookingStore()
  const [loading, setLoading] = useState(false)
  const [unavailableDates, setUnavailableDates] = useState(new Set())
  const [availLoading, setAvailLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const { register, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm({ defaultValues: { timeSlot: 'fullday' } })

  if (!hall) return null
  const today = new Date().toISOString().split('T')[0]

  // Fetch this hall's availability when the modal opens, so the
  // calendar can grey out dates that are already booked. Uses the
  // dedicated hall availability endpoint (auth required). Falls back
  // gracefully (no disabled dates) if the backend is unreachable.
  useEffect(() => {
    if (!open || !hall?._id) return
    let cancelled = false
    const run = async () => {
      setAvailLoading(true)
      try {
        const from = new Date()
        const to = new Date(); to.setFullYear(to.getFullYear() + 1)
        const records = await hallsApi.getAvailability(hall._id, {
          from: from.toISOString().split('T')[0],
          to: to.toISOString().split('T')[0],
        })
        if (cancelled) return
        const blocked = new Set()
        for (const r of records) {
          const taken = r.status === 'blocked' ||
            r.status === 'fully_booked' ||
            (r.bookingLimit && r.currentBookings >= r.bookingLimit)
          if (!taken) continue
          const key = new Date(r.date).toISOString().split('T')[0]
          blocked.add(key)
        }
        setUnavailableDates(blocked)
      } catch (e) {
        // Non-fatal: calendar still works, just without greyed-out dates.
      } finally {
        if (!cancelled) setAvailLoading(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [open, hall?._id])

  const pickedDate = watch('date')
  const dateError = errors.date?.message

  const onSubmit = async (data) => {
    setFormError('')
    if (+data.guests > hall.capacity) {
      toast.error(`This hall fits max ${hall.capacity.toLocaleString()} guests`)
      return
    }
    if (!data.date) {
      toast.error('Please pick an event date on the calendar')
      return
    }
    if (unavailableDates.has(data.date)) {
      toast.error('That date is already booked out for this venue — pick another.')
      return
    }
    setLoading(true)
    try {
      // Persist to the backend via the dedicated hall booking endpoint.
      // This is auth-protected server-side and checks for date/time
      // conflicts, so a 409 means the slot was taken between the
      // calendar loading and the submit — surface it honestly.
      let backendBooking
      try {
        const res = await hallsApi.createBooking({
          hallId: hall._id,
          eventDate: data.date,
          eventType: data.eventType,
          timeSlot: data.timeSlot || 'fullday',
          guestCount: +data.guests,
          customerNotes: data.notes,
          contactName: user.fullName,
          contactPhone: user.phone || '',
          contactEmail: user.email,
        })
        backendBooking = res?.data?.booking
      } catch (e) {
        const msg = e.response?.data?.message || e.response?.data?.error
        // 409 = date/time conflict (the backend caught it) — show the
        // real message instead of silently falling back to local-only.
        if (e.response?.status === 409) {
          setFormError(msg || 'That date and time is already booked.')
          setLoading(false)
          return
        }
        // 401 = session expired while the modal was open — bounce
        // back to login so the user re-auths and returns to the hall.
        if (e.response?.status === 401) {
          setFormError('Your session expired. Please log in again.')
          toast('Please log in again to book this hall.', { icon: '🔐' })
          setTimeout(() => { onClose(); window.location.href = `/login?redirect=${encodeURIComponent(`/halls/${hall._id}`)}` }, 800)
          setLoading(false)
          return
        }
        // Other errors: show the message but still save locally so
        // the user sees an immediate booking card (the backend may be
        // temporarily unreachable). The local card carries a 24-hour
        // soft-hold timer as before.
        setFormError(msg ? `Saved locally — backend note: ${msg}` : 'Saved locally (backend unreachable).')
      }

      // Local 24-hour soft hold (always, for the countdown UX)
      const now = Date.now()
      const bk = {
        id: backendBooking?._id || `bk${now}_${hall._id}`,
        backendId: backendBooking?._id || null,
        hallId: hall._id,
        hallName: hall.name, hallImg: hall.img, hallArea: hall.area,
        hallType: hall.type, price: hall.price,
        customerName: user.fullName, customerEmail: user.email,
        date: data.date, eventType: data.eventType,
        timeSlot: data.timeSlot || 'fullday',
        guests: +data.guests, notes: data.notes,
        bookedAt: now, expiresAt: now + BK_WINDOW, cancelled: false,
        confirmed: backendBooking?.bookingStatus === 'confirmed',
        source: backendBooking ? 'backend' : 'local',
      }
      addBooking(hall._id, bk, user._id)
      reset()
      onClose()
      onSuccess(bk)
      toast.success(`${hall.name} booked for ${data.date}! ${backendBooking ? 'Request sent to the venue. 🎊' : '24-hour window started. 🎊'}`, { duration: 4000 })
    } catch(e) {
      toast.error(e.message || 'Booking failed')
    }
    setLoading(false)
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-lg">
      <div className="bg-gold-gradient px-7 py-6 relative">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-burg/15 text-burg flex items-center justify-center hover:bg-burg/25 transition-all font-bold text-lg leading-none">×</button>
        <h2 className="font-playfair text-xl font-bold text-burg">Confirm Booking 🎊</h2>
        <p className="text-burg/65 text-sm mt-1">Fill in details to reserve this hall</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-4">
        {/* Hall card */}
        <div className="flex gap-3 items-center bg-cream rounded-xl p-3 border border-blush-2">
          <img src={hall.img} alt={hall.name} className="w-16 h-16 rounded-xl object-cover shrink-0"
            onError={e => { e.target.src = VENUE_IMAGES[hall.type] || VENUE_FALLBACK }} />
          <div>
            <div className="font-bold text-gray-900 text-sm leading-tight">{hall.name}</div>
            <div className="text-xs text-gray-500 mt-0.5">📍 {hall.area} · {hall.type}</div>
            <div className="font-playfair font-bold text-burg text-base mt-1">PKR {fmtPKR(hall.price)} / event</div>
          </div>
        </div>

        {/* Top-level error banner — shows the REAL backend message
            (409 conflict, session expired, backend error) instead
            of every failure looking the same. */}
        {formError && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2">
            <span className="text-base shrink-0">⚠️</span>
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        {/* Event date — calendar picker */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            Event Date *
            {availLoading && <span className="text-[10px] text-gray-400 font-normal normal-case tracking-normal">checking availability…</span>}
          </label>
          <input type="hidden" {...register('date', { required: 'Event date is required' })} />
          <MonthCalendar
            value={pickedDate || null}
            disabledDates={unavailableDates}
            minDate={new Date(today)}
            onChange={(iso) => {
              setValue('date', iso, { shouldValidate: true, shouldDirty: true })
            }}
          />
          {pickedDate && (
            <p className="text-xs text-burg font-semibold mt-1">
              📅 Event on {new Date(pickedDate + 'T00:00:00').toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          )}
          {dateError && <p className="text-xs text-red-600">{dateError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Event Type *" {...register('eventType', { required: 'Event type required' })} error={errors.eventType?.message}>
            <option value="">Select…</option>
            {EVENT_TYPES.map(e => <option key={e} value={e}>{e}</option>)}
          </Select>
          <Select label="Preferred Time *" {...register('timeSlot', { required: 'Time slot required' })} error={errors.timeSlot?.message}>
            {TIME_SLOTS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </div>

        <Input label="Guest Count *" type="number" min="1" placeholder="e.g. 300"
          {...register('guests', { required: 'Guest count required', min: { value: 1, message: 'Min 1 guest' } })}
          error={errors.guests?.message} />

        {/* Contact information */}
        <div className="grid grid-cols-2 gap-3">
          <Input label="Contact Name" placeholder="Your name"
            {...register('contactName')} defaultValue={user?.fullName || ''} />
          <Input label="Contact Phone" type="tel" placeholder="0300-1234567"
            {...register('contactPhone')} defaultValue={user?.phone || ''} />
        </div>

        <Textarea label="Special Requests" rows={2} placeholder="Decoration, catering notes…" {...register('notes')} />

        {/* Price summary */}
        <div className="bg-blush rounded-xl p-3">
          <div className="flex justify-between text-sm py-1 font-black text-burg border-t border-blush-2 mt-1 pt-2">
            <span>Total Payable</span>
            <span>PKR {fmtPKR(hall.price)}</span>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
          {loading ? 'Booking…' : '✅ Confirm & Book Now'}
        </button>
      </form>
    </Modal>
  )
}
