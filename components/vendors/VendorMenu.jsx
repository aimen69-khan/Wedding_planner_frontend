'use client'

// Public catering menu shown on a caterer's vendor profile page.
// Fetches the caterer's published (active) food items and renders
// them grouped by category, with the price, serving unit, quantity
// available, veg tag and spice level — so a customer can see exactly
// what the caterer offers and how much of each dish they can prepare.
import { useEffect, useState } from 'react'
import { UtensilsCrossed, Package, Leaf, Flame } from 'lucide-react'
import { cateringApi } from '@/lib/api/catering'
import Spinner from '@/components/ui/Spinner'

const UNIT_LABELS = {
  per_person: 'per person', per_plate: 'per plate', per_tray: 'per tray',
  per_kg: 'per kg', per_dozen: 'per dozen', fixed: 'fixed price',
}
const VEG_LABELS = { veg: 'Veg', non_veg: 'Non-Veg', vegan: 'Vegan', egg: 'Egg' }
const VEG_COLORS = {
  veg: 'bg-green-100 text-green-700 border-green-300',
  non_veg: 'bg-red-100 text-red-700 border-red-300',
  vegan: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  egg: 'bg-amber-100 text-amber-700 border-amber-300',
}

export default function VendorMenu({ vendorId }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(false)

  useEffect(() => {
    let active = true
    cateringApi.getByVendor(vendorId)
      .then(res => active && setItems((res.data.items || []).filter(i => i.active)))
      .catch(() => active && setErr(true))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [vendorId])

  if (loading) return <div className="py-6"><Spinner /></div>
  if (err || items.length === 0) {
    // No menu yet — don't show an empty section that adds visual noise.
    return null
  }

  const grouped = items.reduce((acc, it) => {
    (acc[it.category] ||= []).push(it); return acc
  }, {})

  return (
    <section className="mt-10">
      <h2 className="font-playfair text-xl font-bold text-burg-dark mb-1 flex items-center gap-2">
        <UtensilsCrossed className="text-burg" size={20} /> Catering Menu
      </h2>
      <p className="text-ink-muted text-sm mb-5">
        Dishes this caterer can prepare, with the quantity available per event.
      </p>

      <div className="space-y-6">
        {Object.entries(grouped).map(([cat, list]) => (
          <div key={cat}>
            <h3 className="font-semibold text-ink mb-2.5 text-sm uppercase tracking-wide">{cat}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {list.map(it => (
                <div key={it._id} className="rounded-2xl border border-blush-2 bg-white p-3 flex gap-3">
                  <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-cream flex items-center justify-center">
                    {it.image
                      ? <img src={it.image} alt={it.name} loading="lazy" className="w-full h-full object-cover" />
                      : <UtensilsCrossed size={20} className="text-burg/30" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-ink text-sm truncate">{it.name}</h4>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border shrink-0 ${VEG_COLORS[it.isVeg] || VEG_COLORS.non_veg}`}>
                        {VEG_LABELS[it.isVeg] || it.isVeg}
                      </span>
                    </div>
                    {it.description && (
                      <p className="text-xs text-ink-muted line-clamp-2 mb-1">{it.description}</p>
                    )}
                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs">
                      <span className="font-bold text-burg">Rs {Number(it.price).toLocaleString()} <span className="font-normal text-ink-muted">{UNIT_LABELS[it.servingUnit] || it.servingUnit}</span></span>
                      <span className="inline-flex items-center gap-1 text-ink-muted" title="Quantity available per event">
                        <Package size={11} /> {it.quantityAvailable ?? 0} available
                      </span>
                      {it.spiceLevel > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-orange-600" title={`Spice ${it.spiceLevel}/3`}>
                          {Array.from({length: it.spiceLevel}).map((_,i) => <Flame size={11} key={i} />)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
