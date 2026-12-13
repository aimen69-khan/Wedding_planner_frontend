'use client'
import { useRef, useState } from 'react'
import { Upload, X, Link as LinkIcon } from 'lucide-react'
import toast from 'react-hot-toast'

// Drag-and-drop / tap-to-browse photo picker for hall owners submitting
// their own listing -- lets them pick a photo straight from their phone
// instead of needing it already hosted somewhere.
export default function ImageUpload({ previewUrl, onFileSelected, onUrlChange }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [showUrlField, setShowUrlField] = useState(false)
  const [urlValue, setUrlValue] = useState('')

  const handleFiles = (files) => {
    const file = files?.[0]
    if (!file) return
    if (!/^image\/(jpeg|jpg|png|gif|webp)$/.test(file.type)) {
      toast.error('Please choose a JPG, JPEG, PNG, GIF or WEBP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB.')
      return
    }
    onFileSelected(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const clear = () => {
    onFileSelected(null)
    onUrlChange('')
    setUrlValue('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed transition-colors ${
          dragOver ? 'border-burg bg-blush' : 'border-blush-2 bg-cream/60'
        }`}
      >
        {previewUrl ? (
          <div className="relative p-3">
            <img src={previewUrl} alt="" className="w-full h-44 object-cover rounded-lg" />
            <button
              type="button"
              onClick={clear}
              className="absolute top-5 right-5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center py-9 px-4">
            <div className="w-12 h-12 rounded-full bg-burg/10 flex items-center justify-center mb-3">
              <Upload size={20} className="text-burg" />
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn-primary text-sm py-2.5 px-5 mb-3"
            >
              + Upload Photo
            </button>
            <p className="text-xs text-gray-400 leading-relaxed">
              Tap to choose a photo from your phone or computer<br />
              File size must be less than 5MB &middot; JPG, JPEG, PNG or WEBP<br />
              Use a clear, well-lit photo of your hall's main hall or lawn
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      <button
        type="button"
        onClick={() => setShowUrlField((v) => !v)}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-burg mt-2 transition-colors"
      >
        <LinkIcon size={12} /> {showUrlField ? 'Hide' : 'Or paste an image link instead'}
      </button>

      {showUrlField && (
        <input
          type="text"
          value={urlValue}
          onChange={(e) => { setUrlValue(e.target.value); onUrlChange(e.target.value) }}
          placeholder="https://..."
          className="w-full mt-2 px-3 py-2 rounded-lg border-2 border-blush-2 bg-white text-sm outline-none focus:border-burg"
        />
      )}
    </div>
  )
}
