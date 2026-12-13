'use client'
import { useEffect } from 'react'
import Modal from '../ui/Modal'
import Timer from '../ui/Timer'

export default function SuccessModal({ booking, hall, open, onClose }) {
  if (!booking || !hall) return null

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-sm">
      <div className="p-10 text-center">
        <div className="text-6xl mb-4 animate-bounce-in">🎊</div>
        <h2 className="font-playfair text-2xl font-bold text-burg mb-3">Booking Confirmed!</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-5">
          Your booking for <strong>{hall.name}</strong> on{' '}
          <strong>{new Date(booking.date).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>{' '}
          has been confirmed! Your 24-hour booking window has started.
        </p>
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
          <Timer expiresAt={booking.expiresAt} className="font-playfair font-black text-4xl text-green-700 tracking-widest" />
          <p className="text-green-600 text-xs mt-2">Booking window — time remaining</p>
        </div>
        <button onClick={onClose} className="btn-primary w-full py-3">🏠 Back to Halls</button>
      </div>
    </Modal>
  )
}
