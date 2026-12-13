'use client'
import { Star } from 'lucide-react'

// Full-width background-image promo banner -- text + rating stars +
// description centered over a photo, with a CTA button. Used in place of
// the old side-by-side image+text cards on the homepage.
export default function PromoBanner({ title, tagline, body, img, ctaLabel = 'Book Now', onCtaClick }) {
  return (
    <div
      className="relative bg-cover bg-center min-h-[320px] flex items-center justify-center text-center px-6 py-16"
      style={{ backgroundImage: `url(${img})` }}
    >
      <div className="absolute inset-0 bg-black/55" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <h2 className="font-playfair text-white text-2xl md:text-4xl font-bold tracking-wide uppercase mb-3">
          {title}
        </h2>
        <div className="flex justify-center gap-1 text-gold mb-4">
          {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} fill="currentColor" strokeWidth={0} />)}
        </div>
        <p className="text-white/90 text-base md:text-lg italic leading-relaxed mb-2">{tagline}</p>
        {body && <p className="text-white/60 text-sm mb-6">{body}</p>}
        <button
          onClick={onCtaClick}
          className="inline-flex items-center gap-2 bg-gold text-burg-dark font-bold text-sm px-7 py-3 rounded-xl hover:bg-gold-light transition-colors"
        >
          {ctaLabel} →
        </button>
      </div>
    </div>
  )
}
