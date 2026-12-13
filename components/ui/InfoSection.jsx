'use client'
// A content block: photo on one side, heading + paragraph + CTA on the
// other — the "Hotels in Pakistan" / "Catering in Pakistan" style layout.
// Pass `reverse` to flip which side the image sits on.
export default function InfoSection({ title, body, img, ctaLabel = 'View All', onCtaClick, reverse = false, tone = 'bg-cream' }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden ${tone}`}>
      <div className={`overflow-hidden ${reverse ? 'md:order-2' : ''}`}>
        <img src={img} alt="" className="w-full h-56 md:h-full object-cover" loading="lazy" />
      </div>
      <div className="p-8 flex flex-col justify-center">
        <h3 className="font-playfair text-2xl font-bold text-burg-dark mb-3">{title}</h3>
        <p className="text-stone-600 text-sm leading-relaxed mb-5">{body}</p>
        {onCtaClick && (
          <button
            onClick={onCtaClick}
            className="self-start px-5 py-2.5 rounded-xl bg-burg text-white text-sm font-semibold hover:bg-burg-light transition-colors"
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </div>
  )
}
