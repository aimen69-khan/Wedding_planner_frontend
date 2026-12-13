'use client'

// Client half of the vendor detail page. Receives the vendor as a
// prop (already fetched server-side) and owns the share + contact
// interactions and the portfolio gallery animations.
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Phone, Star, ShieldCheck, Share2, Globe, Instagram, Facebook } from 'lucide-react'
import { fmtPKR, ROLE_LABELS, ROLE_ICONS } from '@/lib/utils/format'
import { CATEGORY_IMAGES } from '@/lib/utils/images'
import toast from 'react-hot-toast'
import VendorMenu from './VendorMenu'

export default function VendorDetailClient({ vendor }) {
  const router = useRouter()

  const initials = (vendor.businessName || vendor.fullName || '?')[0].toUpperCase()
  const cover = vendor.portfolioImages?.[0] || CATEGORY_IMAGES[vendor.role]
  const gallery = vendor.portfolioImages || []
  const icon = ROLE_ICONS[vendor.role] || '🔍'
  const social = vendor.socialLinks || {}
  const vendorName = vendor.businessName || vendor.fullName

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) navigator.share({ title: vendor.businessName || vendor.fullName, url }).catch(() => {})
    else { navigator.clipboard?.writeText(url); toast.success('Link copied!') }
  }

  const handleContact = () => {
    if (vendor.phone) window.open(`tel:${vendor.phone}`)
    else toast('No phone number listed.', { icon: '📞' })
  }

  return (
    <div className="pb-safe">
      {/* Cover */}
      <div className="relative h-56 sm:h-72 overflow-hidden bg-burg-gradient">
        {cover && (
          <img src={cover} alt={`${vendorName} portfolio cover`} loading="lazy" className="w-full h-full object-cover opacity-40"
            onError={e => { e.target.style.display = 'none' }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-burg-ink via-burg-ink/40 to-transparent" />
        <div className="absolute top-4 left-4">
          <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-white/80 hover:text-white text-xs font-semibold">
            <ArrowLeft size={14} /> Back
          </button>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={handleShare} className="w-10 h-10 rounded-full bg-white/15 text-white backdrop-blur-sm flex items-center justify-center hover:bg-white/25 transition-colors">
            <Share2 size={17} />
          </button>
        </div>
      </div>

      {/* Profile head */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gold text-burg-ink flex items-center justify-center text-4xl font-bold border-4 border-white shadow-card-lg shrink-0">
            {initials}
          </div>
          <div className="flex-1 pb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl">{icon}</span>
              <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-burg-dark">{vendor.businessName || vendor.fullName}</h1>
              {vendor.verificationStatus === 'verified' && (
                <span className="badge badge-verified"><ShieldCheck size={11} /> Verified</span>
              )}
            </div>
            <div className="text-ink-soft text-sm mt-1">{ROLE_LABELS[vendor.role] || vendor.role}</div>
            <div className="flex items-center gap-1.5 text-xs text-ink-muted mt-1">
              <MapPin size={12} /> {vendor.city || 'Pakistan'}
              {vendor.address && <span className="text-ink-muted">· {vendor.address}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
        <div>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-7">
            <div className="bg-white rounded-2xl border border-blush-2 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1 text-gold mb-1">
                <Star size={13} /> <span className="font-bold text-ink text-base">{(vendor.averageRating || 0).toFixed(1)}</span>
              </div>
              <div className="text-[11px] text-ink-muted">{vendor.totalReviews || 0} reviews</div>
            </div>
            <div className="bg-white rounded-2xl border border-blush-2 p-3.5 text-center">
              <div className="font-bold text-burg text-base">{vendor.totalBookings || 0}</div>
              <div className="text-[11px] text-ink-muted">bookings</div>
            </div>
            <div className="bg-white rounded-2xl border border-blush-2 p-3.5 text-center">
              <div className="font-bold text-burg text-base">{vendor.yearsOfExperience || 0}+</div>
              <div className="text-[11px] text-ink-muted">years exp.</div>
            </div>
          </div>

          {/* About */}
          <h2 className="font-playfair text-xl font-bold text-burg-dark mb-3">About</h2>
          <p className="text-ink-soft leading-relaxed mb-8">
            {vendor.businessDescription || `${vendor.businessName || vendor.fullName} is a ${ROLE_LABELS[vendor.role] || 'vendor'} based in ${vendor.city || 'Pakistan'}. Contact them directly for availability and a custom quote.`}
          </p>

          {/* Services offered */}
          {vendor.servicesOffered && vendor.servicesOffered.length > 0 && (
            <>
              <h2 className="font-playfair text-xl font-bold text-burg-dark mb-3">Services Offered</h2>
              <div className="flex flex-wrap gap-2 mb-8">
                {vendor.servicesOffered.map((s) => (
                  <span key={s} className="badge badge-burg">{s}</span>
                ))}
              </div>
            </>
          )}

          {/* Portfolio gallery */}
          <h2 className="font-playfair text-xl font-bold text-burg-dark mb-3">Portfolio</h2>
          {gallery.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {gallery.map((g, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                  transition={{ delay: Math.min(i * 0.05, 0.3) }}
                  className="relative rounded-2xl overflow-hidden aspect-square shadow-soft group"
                >
                  <img src={g} alt={`Portfolio ${i + 1}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => { e.target.style.opacity = 0.3 }} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-cream rounded-2xl border-2 border-dashed border-blush-2 p-8 text-center text-ink-muted text-sm">
              No portfolio photos yet.
            </div>
          )}

          {/* Catering menu — shown only for caterers */}
          {vendor.role === 'caterer' && <VendorMenu vendorId={vendor._id} />}
        </div>

        {/* Sidebar — contact card */}
        <div>
          <div className="lg:sticky lg:top-20 card-soft p-5">
            {vendor.basePrice ? (
              <>
                <div className="text-xs text-ink-muted uppercase tracking-wide mb-1">Starting from</div>
                <div className="font-playfair text-3xl font-bold text-burg mb-1">PKR {fmtPKR(vendor.basePrice)}</div>
                <div className="text-xs text-ink-muted mb-5">/ {vendor.pricingType || 'event'}</div>
              </>
            ) : (
              <div className="text-sm text-ink-muted mb-5">Contact for custom pricing</div>
            )}

            <button onClick={handleContact} className="w-full btn-gold py-3.5 text-sm mb-3 flex items-center justify-center gap-2">
              <Phone size={16} /> {vendor.phone ? 'Call now' : 'Get in touch'}
            </button>

            <div className="mt-5 pt-5 border-t border-blush-2 space-y-2 text-xs text-ink-muted">
              <div className="flex items-center gap-2"><ShieldCheck size={13} className="text-sage" /> {vendor.verificationStatus === 'verified' ? 'Verified by Mehfil Bithao' : 'Verification pending'}</div>
              {social.website && <a href={social.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-burg"><Globe size={13} className="text-sage" /> Website</a>}
              {social.instagram && <a href={social.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-burg"><Instagram size={13} className="text-rose" /> Instagram</a>}
              {social.facebook && <a href={social.facebook} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-burg"><Facebook size={13} className="text-burg" /> Facebook</a>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
