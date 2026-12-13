'use client'

// Hall-owner self-service page. Create / edit / delete the owner's
// own hall listings, upload a main photo + gallery, and manage the
// gallery of an existing hall inline. New + edited listings go back
// for admin review before going live.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, ImagePlus } from 'lucide-react'
import { useAuthStore } from '@/lib/store/useAuthStore'
import { hallsApi } from '@/lib/api/halls'
import ImageUpload from '@/components/ui/ImageUpload'
import Spinner from '@/components/ui/Spinner'
import LoginWall from '@/components/auth/LoginWall'
import { PAKISTANI_CITIES, DEFAULT_CITY } from '@/lib/utils/format'
import { VENUE_FALLBACK } from '@/lib/utils/images'

const EMPTY = {
  name: '', type: 'Banquet Hall', city: DEFAULT_CITY, area: '',
  fullLocation: '', capacity: '', price: '', phone: '', desc: '',
}
const TYPES = ['Hotel', 'Marquee', 'Banquet Hall', 'Lawn', 'Rooftop', 'Beach']

export default function MyHallsClient() {
  const { user } = useAuthStore()
  const [halls, setHalls] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const [imageFile, setImageFile] = useState(null)
  const [imageUrl, setImageUrl] = useState('')
  const [existingImg, setExistingImg] = useState('')
  const previewSrc = imageFile ? URL.createObjectURL(imageFile) : (imageUrl || existingImg || '')

  const [galleryFiles, setGalleryFiles] = useState([])
  const [galleryPreviews, setGalleryPreviews] = useState([])
  const [existingGallery, setExistingGallery] = useState([])
  const [managingGallery, setManagingGallery] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await hallsApi.getMy()
      setHalls(res.data.halls)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your halls.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (user?.role === 'hall_owner') load() }, [user?.role])

  if (!user) return <LoginWall to="/my-halls" />

  if (user.role !== 'hall_owner') return (
    <div className="max-w-lg mx-auto text-center py-24 px-4">
      <div className="text-6xl mb-5 animate-float inline-block">🏛️</div>
      <h2 className="font-playfair text-2xl font-bold text-burg mb-3">For Hall Owners Only</h2>
      <p className="text-ink-soft mb-6">This page is for accounts registered as a Hall / Marquee Owner.</p>
      <Link href="/" className="btn-primary px-8 py-3 inline-block">← Back to Home</Link>
    </div>
  )

  const resetImageState = () => {
    setImageFile(null); setImageUrl(''); setExistingImg('')
    setGalleryFiles([]); setGalleryPreviews([])
    setExistingGallery([])
  }

  const openCreate = () => {
    setEditingId(null); setForm(EMPTY); resetImageState(); setShowForm(true)
  }

  const openEdit = (hall) => {
    setEditingId(hall._id)
    setForm({
      name: hall.name, type: hall.type, city: hall.city || DEFAULT_CITY, area: hall.area,
      fullLocation: hall.fullLocation, capacity: hall.capacity, price: hall.price, phone: hall.phone || '', desc: hall.desc,
    })
    setImageFile(null); setImageUrl(''); setExistingImg(hall.img)
    setExistingGallery(hall.images || [])
    setShowForm(true)
  }

  const cancelForm = () => {
    setShowForm(false); setEditingId(null); setForm(EMPTY); resetImageState()
  }

  const save = async (e) => {
    e.preventDefault()
    if (!editingId && !imageFile && !imageUrl) {
      toast.error('Please add a main photo of your hall.')
      return
    }
    setSaving(true)
    try {
      let payload
      if (imageFile || galleryFiles.length) {
        payload = new FormData()
        Object.entries(form).forEach(([k, v]) => payload.append(k, v))
        if (imageFile) payload.append('image', imageFile)
        galleryFiles.forEach((f) => payload.append('images', f))
      } else {
        payload = { ...form }
        if (imageUrl) payload.img = imageUrl
      }

      if (editingId) {
        const res = await hallsApi.updateMy(editingId, payload)
        setHalls((prev) => prev.map((h) => (h._id === editingId ? res.data.hall : h)))
        toast.success('Hall updated — resubmitted for admin review.')
      } else {
        const res = await hallsApi.createMy(payload)
        setHalls((prev) => [res.data.hall, ...prev])
        toast.success('Hall submitted! An admin will review it before it goes live.')
      }
      cancelForm()
    } catch (err) {
      toast.error(err.response?.data?.message || (editingId ? 'Update failed.' : 'Submission failed.'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm('Delete this hall listing?')) return
    try {
      await hallsApi.deleteMy(id)
      setHalls((prev) => prev.filter((h) => h._id !== id))
      toast.success('Hall deleted.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.')
    }
  }

  const handleAddGallery = async (hall, files) => {
    if (!files?.length) return
    const fd = new FormData()
    files.forEach((f) => fd.append('images', f))
    try {
      const res = await hallsApi.addImages(hall._id, fd)
      setHalls((prev) => prev.map((h) => (h._id === hall._id ? { ...h, images: res.data.images } : h)))
      toast.success('Photos added.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.')
    }
  }

  const handleRemoveGalleryImage = async (hall, url) => {
    try {
      const res = await hallsApi.removeImage(hall._id, url)
      setHalls((prev) => prev.map((h) => (h._id === hall._id ? { ...h, images: res.data.images } : h)))
      toast.success('Photo removed.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Remove failed.')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-safe">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-burg-dark">My Halls</h1>
          <p className="text-ink-soft text-sm mt-1">Manage the venues you've listed on Mehfil Bithao.</p>
        </div>
        <button onClick={showForm ? cancelForm : openCreate} className="btn-primary text-sm py-2.5 px-5">
          {showForm ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Add a Hall</>}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-blush-2 shadow-card p-5 sm:p-6 mb-7">
          <p className="text-xs text-ink-soft bg-gold-soft/50 border border-gold/20 rounded-xl px-3.5 py-2.5 mb-4">
            {editingId ? 'Editing sends this hall back for admin review before it shows live again.' : 'New listings are reviewed by our team before they go live — usually within 24 hours.'}
          </p>
          <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input placeholder="Hall name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-sm" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-sm bg-white">
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-sm bg-white">
              {PAKISTANI_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input placeholder="Area (e.g. F-6, Clifton)" required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input-sm" />
            <input placeholder="Full address" required value={form.fullLocation} onChange={(e) => setForm({ ...form, fullLocation: e.target.value })} className="input-sm sm:col-span-2" />
            <input type="number" placeholder="Capacity" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="input-sm" />
            <input type="number" placeholder="Price (PKR, per event)" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-sm" />
            <input placeholder="Contact phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-sm sm:col-span-2" />

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-ink-soft block mb-1.5">Main Photo</label>
              <ImageUpload
                previewUrl={previewSrc}
                onFileSelected={(file) => { setImageFile(file); if (file) setImageUrl('') }}
                onUrlChange={(url) => { setImageUrl(url); if (url) setImageFile(null) }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-ink-soft block mb-1.5">More photos (optional gallery)</label>
              <GalleryPicker
                previews={galleryPreviews}
                onPick={(files) => {
                  const valid = Array.from(files).filter((f) => /^image\//.test(f.type) && f.size <= 5 * 1024 * 1024)
                  setGalleryFiles((prev) => [...prev, ...valid].slice(0, 10))
                  setGalleryPreviews((prev) => [...prev, ...valid.map((f) => URL.createObjectURL(f))])
                }}
                onRemove={(i) => {
                  URL.revokeObjectURL(galleryPreviews[i])
                  setGalleryFiles((prev) => prev.filter((_, idx) => idx !== i))
                  setGalleryPreviews((prev) => prev.filter((_, idx) => idx !== i))
                }}
              />
            </div>

            <textarea placeholder="Short description of your hall" required rows={3} value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })} className="input-sm sm:col-span-2 resize-none" />

            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60">
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Submit Hall for Review'}
              </button>
              <button type="button" onClick={cancelForm} className="btn-outline py-3 px-5 text-sm">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : halls.length === 0 ? (
        <div className="text-center py-16 text-ink-muted">
          <div className="text-5xl mb-4 animate-float inline-block">🏛️</div>
          <h3 className="font-playfair text-xl text-ink mb-2">No halls listed yet</h3>
          <p>Add your first hall to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {halls.map((h) => (
            <div key={h._id} className="bg-white rounded-2xl border border-blush-2 shadow-card overflow-hidden">
              <div className="p-4 flex gap-4 items-center">
                <img src={h.img} alt="" className="w-20 h-16 object-cover rounded-xl shrink-0"
                  onError={(e) => { e.target.src = VENUE_FALLBACK }} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-burg-dark truncate">{h.name}</h3>
                  <p className="text-xs text-ink-muted">{h.type} · {h.area}, {h.city} · PKR {Number(h.price).toLocaleString()}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5 items-center">
                    <StatusBadge active={h.active} />
                    {!h.verified && <span className="badge badge-gold">Pending Review</span>}
                    {(h.images?.length || 0) > 0 && (
                      <span className="badge badge-burg">📷 {h.images.length} photo{(h.images.length) > 1 ? 's' : ''}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button onClick={() => openEdit(h)} className="w-9 h-9 rounded-lg border border-blush-2 flex items-center justify-center text-ink-muted hover:text-burg hover:border-burg transition-colors" aria-label="Edit">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(h._id)} className="w-9 h-9 rounded-lg border border-blush-2 flex items-center justify-center text-ink-muted hover:text-red-600 hover:border-red-300 transition-colors" aria-label="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Inline gallery management */}
              {(h.images?.length || managingGallery === h._id) && (
                <div className="bg-cream/50 border-t border-blush-2 px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-burg uppercase tracking-wide">Gallery ({h.images?.length || 0})</span>
                    <label className="text-[11px] font-semibold text-gold-dark cursor-pointer hover:text-burg inline-flex items-center gap-1">
                      <ImagePlus size={12} /> Add
                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { handleAddGallery(h, e.target.files); e.target.value = '' }} />
                    </label>
                  </div>
                  {h.images?.length > 0 ? (
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                      {h.images.map((url, i) => (
                        <div key={i} className="relative rounded-lg overflow-hidden w-20 h-16 shrink-0">
                          <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.opacity = 0.3 }} />
                          <button
                            onClick={() => handleRemoveGalleryImage(h, url)}
                            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-burg-ink/70 text-white flex items-center justify-center hover:bg-red-700"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-ink-muted">No gallery photos yet. Tap "Add" to upload.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ active }) {
  return active
    ? <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 font-semibold">Live</span>
    : <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-ink-muted font-semibold">Not Live Yet</span>
}

function GalleryPicker({ previews, onPick, onRemove }) {
  const ref = useRef()
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="shrink-0 w-20 h-20 rounded-xl border-2 border-dashed border-blush-2 flex flex-col items-center justify-center gap-1 text-ink-muted hover:border-gold hover:text-burg transition-colors"
        >
          <ImagePlus size={18} />
          <span className="text-[10px]">Add</span>
        </button>
        {previews.map((p, i) => (
          <div key={i} className="relative rounded-xl overflow-hidden w-20 h-20 shrink-0 shadow-soft">
            <img src={p} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-burg-ink/70 text-white flex items-center justify-center"
            >
              <X size={10} />
            </button>
          </div>
        ))}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { onPick(e.target.files); e.target.value = '' }} />
    </div>
  )
}
