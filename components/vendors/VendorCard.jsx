'use client'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { MapPin, ShieldCheck } from 'lucide-react'
import { fmtPKR, stars, ROLE_LABELS } from '@/lib/utils/format'
import { CATEGORY_IMAGES } from '@/lib/utils/images'
import Badge from '../ui/Badge'

// Vendor card for the category listing. Clicking navigates to the
// vendor's own detail page (/vendor/:id) where their portfolio
// gallery + services are shown.
export default function VendorCard({ vendor, index = 0 }) {
  const router = useRouter()
  const navigate = router.push
  const initials = (vendor.businessName || vendor.fullName || '?')[0].toUpperCase()
  // Cover: the vendor's own first portfolio photo if they have one,
  // otherwise a locally-bundled category image matching their role,
  // so the card never looks empty even before they upload photos.
  const cover = vendor.portfolioImages?.[0] || CATEGORY_IMAGES[vendor.role]

  return (
    <motion.div
      className="card cursor-pointer group"
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4) }}
      onClick={() => navigate(`/vendor/${vendor._id}`)}
    >
      {/* Header */}
      <div className="relative h-44 overflow-hidden bg-burg-gradient">
        <img src={cover} alt={vendor.businessName || vendor.fullName} loading="lazy"
          className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-gold text-burg-ink flex items-center justify-center text-2xl font-bold border-4 border-white/30 mb-2 shadow-gold">
            {initials}
          </div>
          <div className="text-white font-bold text-sm text-center px-2 line-clamp-1">{vendor.businessName || vendor.fullName}</div>
          <div className="text-gold text-xs mt-0.5">{ROLE_LABELS[vendor.role] || vendor.role}</div>
        </div>
        {vendor.verificationStatus === 'verified' && (
          <div className="absolute top-2 right-2"><Badge variant="verified"><ShieldCheck size={11} /> Verified</Badge></div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="text-xs text-ink-muted flex items-center gap-1 mb-2">
          <MapPin size={11} /> {vendor.city || 'Pakistan'}
        </div>
        <div className="flex items-center gap-1.5 text-sm font-semibold mb-2">
          <span className="text-gold text-xs">{stars(vendor.averageRating || 0)}</span>
          <span className="text-ink">{(vendor.averageRating || 0).toFixed(1)}</span>
          <span className="text-ink-muted font-normal text-xs">({vendor.totalReviews || 0})</span>
        </div>
        {vendor.businessDescription ? (
          <p className="text-xs text-ink-soft line-clamp-2 mb-2 leading-relaxed">{vendor.businessDescription}</p>
        ) : null}
        {vendor.basePrice
          ? <div className="font-playfair font-bold text-burg">PKR {fmtPKR(vendor.basePrice)} <span className="text-xs text-ink-muted font-normal font-inter">/ {vendor.pricingType || 'event'}</span></div>
          : <div className="text-xs text-ink-muted">Contact for pricing</div>
        }
      </div>
    </motion.div>
  )
}
