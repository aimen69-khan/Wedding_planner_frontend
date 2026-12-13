'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { ArrowRight, Wallet } from 'lucide-react'
import { FEATURED_CATEGORIES, MORE_CATEGORIES, DEFAULT_CITY } from '@/lib/utils/format'
import { CATEGORY_IMAGES, HERO_IMAGE } from '@/lib/utils/images'

// All vendor + venue categories shown on the homepage. Each card
// uses its category's cover photo as a full-bleed background with a
// dark gradient overlay, so the grid reads as a premium editorial
// spread instead of a row of flat coloured pills.
//
// Images come from the local bundle (utils/images.js) — these are
// real wedding photos shipped with the app, so the tiles can never
// 404 the way the old hotlinked Unsplash URLs did.
//
// The first 8 are the "featured" services (the same ones the search
// bar lists first); the remaining 9 are shown in a second row
// labeled "More services" so every category is reachable from the
// homepage, not just the 8 featured ones.
//
// One of the featured tiles is special: the `budget` role opens the
// Budget Matcher modal (via onBudgetClick) instead of navigating —
// the budget matcher no longer has its own section on the page.
export default function CategoryShowcase({ onBudgetClick }) {
  const router = useRouter()
  const navigate = router.push

  const handleClick = (cat) => {
    if (cat.special === 'budget') {
      onBudgetClick?.()
      return
    }
    const qs = `?city=${DEFAULT_CITY}`
    navigate(cat.role === 'halls' ? `/halls${qs}` : `/vendors/${cat.role}${qs}`)
  }

  // The budget tile has no per-role photo, so it reuses the hero
  // wedding image as its backdrop.
  const imgFor = (role) => (role === 'budget' ? HERO_IMAGE : CATEGORY_IMAGES[role])

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center mb-10">
        <p className="section-eyebrow mb-3">Browse by service</p>
        <h2 className="font-playfair text-2xl sm:text-4xl font-bold text-burg-dark">
          Find every wedding service
        </h2>
        <p className="text-ink-soft text-sm mt-2 max-w-xl mx-auto">
          From grand marquees in Islamabad to henna artists in Lahore — one platform, every vendor.
        </p>
      </div>

      {/* Featured row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {FEATURED_CATEGORIES.map((cat, i) => (
          <Tile key={cat.role} cat={cat} index={i} img={imgFor(cat.role)} onClick={handleClick} />
        ))}
      </div>

      {/* More services row */}
      <div className="text-center mt-12 mb-6">
        <p className="section-eyebrow mb-3">More services</p>
        <h2 className="font-playfair text-xl sm:text-2xl font-bold text-burg-dark">
          Specialists for every detail
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {MORE_CATEGORIES.map((cat, i) => (
          <Tile key={cat.role} cat={cat} index={i} img={imgFor(cat.role)} onClick={handleClick} compact />
        ))}
      </div>
    </section>
  )
}

function Tile({ cat, index, img, onClick, compact = false }) {
  return (
    <motion.button
      onClick={() => onClick(cat)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -4 }}
      className={`group relative overflow-hidden rounded-3xl text-left shadow-card hover:shadow-card-lg transition-shadow ${
        compact ? 'aspect-[4/3]' : 'aspect-[4/5] sm:aspect-square'
      }`}
    >
      {img && (
        <img
          src={img}
          alt={cat.label}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      )}
      {/* Always-on gradient so text is readable even if the image is slow */}
      <div className="absolute inset-0 bg-gradient-to-t from-burg-ink/90 via-burg-dark/40 to-transparent" />

      <div className="absolute top-3 left-3 w-10 h-10 rounded-full glass-card flex items-center justify-center text-lg">
        {cat.special === 'budget' ? <Wallet size={16} className="text-gold" /> : cat.icon}
      </div>

      {cat.special === 'budget' && (
        <span className="absolute top-3 right-3 badge badge-gold text-[10px] py-0.5 px-2">
          Smart Match
        </span>
      )}

      <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
        <h3 className="font-playfair text-white text-sm sm:text-base font-bold leading-tight text-shadow-sm">
          {cat.label}
        </h3>
        <div className="flex items-center gap-1 text-gold-light text-[11px] mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {cat.special === 'budget' ? 'Find my hall' : 'Explore'} <ArrowRight size={11} />
        </div>
      </div>
    </motion.button>
  )
}
