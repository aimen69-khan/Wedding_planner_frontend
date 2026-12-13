'use client'

// Self-service portfolio page for every vendor role. Lets a vendor
// pick multiple photos straight from their phone and upload them to
// their public portfolio, which then shows up on the vendor detail
// page (/vendor/:id) and as the backdrop of their card.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Upload, X, Trash2, ImagePlus, Check } from 'lucide-react'
import { useAuthStore } from '@/lib/store/useAuthStore'
import LoginWall from '@/components/auth/LoginWall'
import { authApi } from '@/lib/api/auth'
import { ROLE_ICONS, ROLE_LABELS, isVendorRole } from '@/lib/utils/format'
import Spinner from '@/components/ui/Spinner'

export default function MyPortfolioClient() {
  const { user, updateUser } = useAuthStore()
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [pendingFiles, setPendingFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const inputRef = useRef(null)
  const dropRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await authApi.getMe()
      setImages(res.data.user.portfolioImages || [])
      if (res.data.user.portfolioImages !== user?.portfolioImages) {
        updateUser({ portfolioImages: res.data.user.portfolioImages })
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your portfolio.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (user && isVendorRole(user.role)) load() }, [user?.role])

  if (!user) return <LoginWall />
  if (!isVendorRole(user.role)) return <NotAVendor role={user.role} fullName={user.fullName} />

  const pickFiles = (files) => {
    const list = Array.from(files || [])
    const valid = list.filter((f) => /^image\/(jpeg|jpg|png|gif|webp)$/.test(f.type) && f.size <= 5 * 1024 * 1024)
    const rejected = list.length - valid.length
    if (rejected > 0) toast.error(`${rejected} file${rejected > 1 ? 's' : ''} skipped — must be an image under 5MB.`)
    if (!valid.length) return
    setPendingFiles((prev) => [...prev, ...valid].slice(0, 10))
    setPreviews((prev) => [...prev, ...valid.map((f) => ({ url: URL.createObjectURL(f), name: f.name }))])
  }

  const removePending = (idx) => {
    URL.revokeObjectURL(previews[idx]?.url)
    setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
    setPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const upload = async () => {
    if (!pendingFiles.length) return
    setUploading(true)
    try {
      const fd = new FormData()
      pendingFiles.forEach((f) => fd.append('images', f))
      const res = await authApi.addPortfolioImages(fd)
      setImages(res.data.portfolioImages || [])
      updateUser({ portfolioImages: res.data.portfolioImages })
      pendingFiles.forEach((_, i) => URL.revokeObjectURL(previews[i]?.url))
      setPendingFiles([])
      setPreviews([])
      if (inputRef.current) inputRef.current.value = ''
      toast.success('Photos added to your portfolio!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const removeExisting = async (url) => {
    setRemoving(url)
    try {
      const res = await authApi.removePortfolioImage(url)
      setImages(res.data.portfolioImages || [])
      updateUser({ portfolioImages: res.data.portfolioImages })
      toast.success('Photo removed.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Remove failed.')
    } finally {
      setRemoving(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-safe">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-gold-dark text-xs font-semibold uppercase tracking-wide mb-2">
          <span className="text-lg">{ROLE_ICONS[user.role]}</span> {ROLE_LABELS[user.role]}
        </div>
        <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-burg-dark">My Portfolio</h1>
        <p className="text-ink-soft text-sm mt-1.5">
          Upload photos of your work — these show up on your public profile and help couples find you.
        </p>
      </div>

      {/* Uploader */}
      <div
        ref={dropRef}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFiles(e.dataTransfer.files) }}
        className={`rounded-3xl border-2 border-dashed transition-colors p-6 sm:p-8 text-center ${
          dragOver ? 'border-gold bg-gold-soft/40' : 'border-blush-2 bg-cream/50'
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-burg/10 flex items-center justify-center mb-3 mx-auto">
          <Upload size={22} className="text-burg" />
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-primary text-sm py-2.5 px-5 mb-2"
        >
          <ImagePlus size={16} /> Choose Photos
        </button>
        <p className="text-xs text-ink-muted leading-relaxed">
          Tap to pick from your phone or drag &amp; drop here<br />
          JPG, PNG, GIF or WEBP · up to 5MB each · max 10 at a time
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          multiple
          onChange={(e) => { pickFiles(e.target.files); if (inputRef.current) inputRef.current.value = '' }}
          className="hidden"
        />
      </div>

      {/* Pending previews */}
      {previews.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
          <div className="text-xs font-semibold text-ink-soft mb-2">Ready to upload ({pendingFiles.length})</div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
            {previews.map((p, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden aspect-square shadow-soft">
                <img src={p.url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePending(i)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-burg-ink/70 text-white flex items-center justify-center hover:bg-burg-ink"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={upload} disabled={uploading} className="btn-gold flex-1 py-3 text-sm disabled:opacity-60">
              {uploading ? 'Uploading…' : <><Check size={16} /> Upload {pendingFiles.length} photo{pendingFiles.length > 1 ? 's' : ''}</>}
            </button>
            <button onClick={() => { previews.forEach((p) => URL.revokeObjectURL(p.url)); setPendingFiles([]); setPreviews([]) }} className="btn-outline py-3 px-5 text-sm">
              Clear
            </button>
          </div>
        </motion.div>
      )}

      {/* Existing gallery */}
      <div className="mt-8">
        <h2 className="font-playfair text-lg font-bold text-burg-dark mb-3">Your portfolio</h2>
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : images.length === 0 ? (
          <div className="bg-cream rounded-2xl border-2 border-dashed border-blush-2 p-8 text-center text-ink-muted text-sm">
            No photos yet — upload your first above.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((url, i) => (
              <motion.div
                key={url + i}
                initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
                className="relative rounded-2xl overflow-hidden aspect-square shadow-soft group"
              >
                <img src={url} alt={`Portfolio ${i + 1}`} loading="lazy" className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.opacity = 0.3 }} />
                <button
                  onClick={() => removeExisting(url)}
                  disabled={removing === url}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-burg-ink/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function NotAVendor({ role, fullName }) {
  return (
    <div className="max-w-lg mx-auto text-center py-24 px-4">
      <div className="text-6xl mb-5 animate-float inline-block">📸</div>
      <h2 className="font-playfair text-2xl font-bold text-burg mb-3">For vendors only</h2>
      <p className="text-ink-soft mb-6">
        Hi {fullName?.split(' ')[0] || 'there'} — this page is for service providers (caterers, photographers, decorators, etc.).
        {role === 'hall_owner' && ' As a hall owner, manage your venues from the My Halls page.'}
        {role === 'customer' && ' As a customer, browse venues and vendors from the home page.'}
      </p>
      {role === 'hall_owner' && <Link href="/my-halls" className="btn-primary px-8 py-3 inline-block">Go to My Halls →</Link>}
      {role === 'customer' && <Link href="/halls" className="btn-primary px-8 py-3 inline-block">Browse venues →</Link>}
    </div>
  )
}
