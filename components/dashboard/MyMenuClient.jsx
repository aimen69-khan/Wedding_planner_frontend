'use client'

// Self-service catering menu for users whose role is 'caterer'.
// Lets a caterer add food items with the amount (quantity) they can
// prepare, a price per serving unit, a category, a veg/spice tag,
// and an optional dish photo — and toggle each item on/off or
// delete it. Customers browse the published menu on the vendor's
// public profile page (/vendor/:id).
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, UtensilsCrossed, X, ChefHat, Leaf, Flame, Package } from 'lucide-react'
import { useAuthStore } from '@/lib/store/useAuthStore'
import { cateringApi } from '@/lib/api/catering'
import Spinner from '@/components/ui/Spinner'

const EMPTY = {
  name: '', description: '', category: 'Main Course', price: '',
  servingUnit: 'per_person', quantityAvailable: '', isVeg: 'non_veg',
  spiceLevel: 1, active: true, image: null,
}

const UNIT_LABELS = {
  per_person: 'per person', per_plate: 'per plate', per_tray: 'per tray',
  per_kg: 'per kg', per_dozen: 'per dozen', fixed: 'fixed price',
}
const VEG_LABELS = { veg: 'Vegetarian', non_veg: 'Non-Veg', vegan: 'Vegan', egg: 'Contains Egg' }
const VEG_COLORS = {
  veg: 'bg-green-100 text-green-700 border-green-300',
  non_veg: 'bg-red-100 text-red-700 border-red-300',
  vegan: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  egg: 'bg-amber-100 text-amber-700 border-amber-300',
}

export default function MyMenuClient() {
  const { user } = useAuthStore()
  const [items, setItems] = useState([])
  const [options, setOptions] = useState({ categories: [], servingUnits: [] })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)   // null | 'new' | item._id
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [pendingImage, setPendingImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const fileRef = useRef(null)

  // Only caterers reach this page, but guard anyway.
  const isCaterer = user?.role === 'caterer'

  const load = async () => {
    setLoading(true)
    try {
      const [menuRes, optRes] = await Promise.all([
        cateringApi.getMy(),
        cateringApi.getOptions(),
      ])
      setItems(menuRes.data.items || [])
      setOptions({
        categories: optRes.data.categories || [],
        servingUnits: optRes.data.servingUnits || [],
      })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your menu.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (isCaterer) load() }, [isCaterer])
  if (!isCaterer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <ChefHat size={48} className="mx-auto text-burg mb-4" />
        <h1 className="font-playfair text-2xl font-bold text-ink mb-2">Catering Menu</h1>
        <p className="text-ink-muted mb-6">Only caterer accounts can manage a food menu.</p>
        <Link href="/" className="inline-flex items-center gap-2 bg-burg text-white px-5 py-2.5 rounded-xl font-medium hover:bg-burg-ink transition-colors">
          Back home
        </Link>
      </div>
    )
  }
  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>

  const openNew = () => {
    setForm(EMPTY); setPendingImage(null); setImagePreview(null)
    setEditing('new')
  }
  const openEdit = (it) => {
    setForm({ ...EMPTY, ...it, price: String(it.price), quantityAvailable: String(it.quantityAvailable ?? '') })
    setPendingImage(null); setImagePreview(it.image || null)
    setEditing(it._id)
  }
  const close = () => { setEditing(null); setForm(EMPTY); setPendingImage(null); setImagePreview(null) }

  const onPickImage = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB.'); return }
    setPendingImage(f)
    setImagePreview(URL.createObjectURL(f))
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Item name is required.'); return }
    if (form.price === '' || isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) {
      toast.error('Please enter a valid price.'); return
    }
    setSaving(true)
    try {
      // Build a multipart payload only when a new photo was chosen;
      // otherwise send JSON (smaller, faster).
      let payload = { ...form }
      // numbers
      payload.price = parseFloat(form.price)
      payload.quantityAvailable = form.quantityAvailable === '' ? 0 : parseInt(form.quantityAvailable) || 0
      payload.spiceLevel = parseInt(form.spiceLevel) || 0
      payload.active = form.active
      if (pendingImage) {
        const fd = new FormData()
        Object.keys(payload).forEach(k => {
          fd.append(k, payload[k])
        })
        fd.append('image', pendingImage)
        payload = fd
      }
      if (editing === 'new') {
        const res = await cateringApi.create(payload)
        setItems(prev => [res.data.item, ...prev])
        toast.success('Menu item added! 🍽️')
      } else {
        const res = await cateringApi.update(editing, payload)
        setItems(prev => prev.map(i => i._id === editing ? res.data.item : i))
        toast.success('Menu item updated.')
      }
      close()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the item.')
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (it) => {
    try {
      const res = await cateringApi.toggle(it._id)
      setItems(prev => prev.map(i => i._id === it._id ? res.data.item : i))
      toast.success(`Item ${res.data.item.active ? 'activated' : 'paused'}.`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not toggle the item.')
    }
  }

  const remove = async (it) => {
    if (!confirm(`Delete "${it.name}"? This can't be undone.`)) return
    try {
      await cateringApi.remove(it._id)
      setItems(prev => prev.filter(i => i._id !== it._id))
      toast.success('Item deleted.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the item.')
    }
  }

  const activeCount = items.filter(i => i.active).length

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-ink flex items-center gap-2">
            <UtensilsCrossed className="text-burg" /> My Menu
          </h1>
          <p className="text-ink-muted text-sm mt-1">
            Add the dishes you can serve, with the amount (quantity) you can prepare per event.
            Customers see your active items on your public profile.
          </p>
        </div>
        <button onClick={openNew}
          className="inline-flex items-center justify-center gap-2 bg-burg text-white px-5 py-2.5 rounded-xl font-medium hover:bg-burg-ink transition-colors shadow-card">
          <Plus size={18} /> Add Dish
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-cream rounded-2xl p-4 border border-blush-2 text-center">
          <div className="text-2xl font-bold text-burg">{items.length}</div>
          <div className="text-xs text-ink-muted">Total dishes</div>
        </div>
        <div className="bg-cream rounded-2xl p-4 border border-blush-2 text-center">
          <div className="text-2xl font-bold text-green-700">{activeCount}</div>
          <div className="text-xs text-ink-muted">Active (visible)</div>
        </div>
        <div className="bg-cream rounded-2xl p-4 border border-blush-2 text-center">
          <div className="text-2xl font-bold text-burg">{items.length - activeCount}</div>
          <div className="text-xs text-ink-muted">Paused</div>
        </div>
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="text-center py-16 bg-cream rounded-3xl border-2 border-dashed border-blush-2">
          <ChefHat size={48} className="mx-auto text-burg/50 mb-3" />
          <h3 className="font-semibold text-ink mb-1">No dishes yet</h3>
          <p className="text-ink-muted text-sm mb-5">Add your first food item to start your menu.</p>
          <button onClick={openNew} className="inline-flex items-center gap-2 bg-burg text-white px-5 py-2.5 rounded-xl font-medium hover:bg-burg-ink transition-colors">
            <Plus size={18} /> Add your first dish
          </button>
        </div>
      )}

      {/* List grouped by category */}
      {items.length > 0 && (
        <div className="space-y-6">
          {Object.entries(
            items.reduce((acc, it) => {
              (acc[it.category] ||= []).push(it); return acc
            }, {})
          ).map(([cat, list]) => (
            <div key={cat}>
              <h2 className="font-playfair text-lg font-bold text-ink mb-3 flex items-center gap-2">
                {cat} <span className="text-xs font-normal text-ink-muted">({list.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {list.map(it => (
                  <motion.div key={it._id} layout
                    className={`rounded-2xl border p-4 bg-white flex gap-3 ${it.active ? 'border-blush-2' : 'border-dashed border-ink-muted/30 opacity-70'}`}>
                    {/* image */}
                    <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-cream flex items-center justify-center">
                      {it.image
                        ? <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                        : <UtensilsCrossed size={24} className="text-burg/30" />}
                    </div>
                    {/* body */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-ink truncate">{it.name}</h3>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${VEG_COLORS[it.isVeg] || VEG_COLORS.non_veg}`}>
                          {VEG_LABELS[it.isVeg] || it.isVeg}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted line-clamp-2 mb-1">{it.description || '—'}</div>
                      <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs">
                        <span className="font-bold text-burg">Rs {it.price.toLocaleString()} <span className="font-normal text-ink-muted">{UNIT_LABELS[it.servingUnit] || it.servingUnit}</span></span>
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <Package size={11} /> qty: {it.quantityAvailable ?? 0}
                        </span>
                        {it.spiceLevel > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-orange-600">
                            {Array.from({length: it.spiceLevel}).map((_,i) => <Flame size={11} key={i} />)}
                          </span>
                        )}
                        {!it.active && <span className="text-ink-muted italic">paused</span>}
                      </div>
                      {/* actions */}
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => openEdit(it)} className="text-xs inline-flex items-center gap-1 text-burg hover:underline">
                          <Pencil size={12} /> Edit
                        </button>
                        <button onClick={() => toggle(it)} className="text-xs inline-flex items-center gap-1 text-amber-700 hover:underline">
                          {it.active ? 'Pause' : 'Activate'}
                        </button>
                        <button onClick={() => remove(it)} className="text-xs inline-flex items-center gap-1 text-red-600 hover:underline">
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor modal */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-burg-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={close}>
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] overflow-y-auto">
              <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-blush px-5 py-4 flex items-center justify-between">
                <h2 className="font-playfair text-xl font-bold text-ink">
                  {editing === 'new' ? 'Add a dish' : 'Edit dish'}
                </h2>
                <button onClick={close} className="w-8 h-8 rounded-full hover:bg-cream flex items-center justify-center">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={save} className="p-5 space-y-4">
                {/* Image picker */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">Dish photo (optional)</label>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-cream border border-blush-2 flex items-center justify-center shrink-0">
                      {imagePreview
                        ? <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                        : <UtensilsCrossed size={28} className="text-burg/30" />}
                    </div>
                    <div className="flex flex-col gap-2">
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="text-xs bg-cream border border-blush-2 px-3 py-2 rounded-xl hover:bg-blush/40">
                        {imagePreview ? 'Change photo' : 'Upload photo'}
                      </button>
                      {imagePreview && (
                        <button type="button" onClick={() => { setPendingImage(null); setImagePreview(null); if (fileRef.current) fileRef.current.value = '' }}
                          className="text-xs text-red-600 hover:underline">Remove</button>
                      )}
                      <input ref={fileRef} type="file" accept="image/*" onChange={onPickImage} className="hidden" />
                    </div>
                  </div>
                </div>

                <Field label="Dish name *">
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="e.g. Chicken Biryani"
                    className="input-base" />
                </Field>

                <Field label="Description">
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                    rows={2} placeholder="Short description of the dish"
                    className="input-base resize-none" />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category">
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                      className="input-base">
                      {options.categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="Serving unit">
                    <select value={form.servingUnit} onChange={e => setForm({...form, servingUnit: e.target.value})}
                      className="input-base">
                      {options.servingUnits.map(u => <option key={u} value={u}>{UNIT_LABELS[u] || u}</option>)}
                    </select>
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Price (PKR) *">
                    <input type="number" min="0" step="1" value={form.price}
                      onChange={e => setForm({...form, price: e.target.value})}
                      placeholder="e.g. 450" className="input-base" />
                  </Field>
                  <Field label="Quantity available">
                    <input type="number" min="0" step="1" value={form.quantityAvailable}
                      onChange={e => setForm({...form, quantityAvailable: e.target.value})}
                      placeholder="e.g. 500 (0 = unavailable)" className="input-base" />
                  </Field>
                </div>
                <p className="text-xs text-ink-muted -mt-2">Quantity = how many of this item you can prepare for one event. Customers see this on your menu.</p>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Type">
                    <select value={form.isVeg} onChange={e => setForm({...form, isVeg: e.target.value})}
                      className="input-base">
                      {Object.entries(VEG_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </Field>
                  <Field label="Spice level (0-3)">
                    <input type="number" min="0" max="3" value={form.spiceLevel}
                      onChange={e => setForm({...form, spiceLevel: e.target.value})}
                      className="input-base" />
                  </Field>
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.active}
                    onChange={e => setForm({...form, active: e.target.checked})}
                    className="w-4 h-4 accent-burg" />
                  <span>Active (visible to customers on your profile)</span>
                </label>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={close}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-blush-2 text-ink hover:bg-cream font-medium">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-burg text-white font-medium hover:bg-burg-ink disabled:opacity-60 flex items-center justify-center gap-2">
                    {saving ? <Spinner size="sm" /> : <Plus size={18} />}
                    {editing === 'new' ? 'Add dish' : 'Save changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-ink mb-1.5">{label}</label>
      {children}
    </div>
  )
}
