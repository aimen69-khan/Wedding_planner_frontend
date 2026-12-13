'use client'
import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export default function Modal({ open, onClose, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`modal-box ${maxWidth} w-full`}
            initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.88, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={e => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ModalHeader({ title, subtitle, onClose, gold = false }) {
  return (
    <div className={`${gold ? 'bg-gold-gradient' : 'bg-gradient-to-br from-burg-dark to-burg-light'} px-7 py-6 relative`}>
      <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white hover:rotate-90 transition-all duration-200">
        <X size={18} />
      </button>
      <h2 className={`font-playfair text-xl font-bold ${gold ? 'text-burg' : 'text-gold'}`}>{title}</h2>
      {subtitle && <p className={`text-sm mt-1 ${gold ? 'text-burg/70' : 'text-white/65'}`}>{subtitle}</p>}
    </div>
  )
}
