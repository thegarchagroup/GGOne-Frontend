import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { uploadImage } from '../../api/adminApi'
import { assetUrl, errorMessage } from '../../utils/helpers'

const MAX_MB = 5

/** Picks an image, uploads it right away and reports the stored URL through onChange. */
export default function ImageUploader({ value, onChange, aspect = '16 / 9', label = 'Card picture' }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return setError('Use a JPG, PNG, WEBP or GIF image')
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be under ${MAX_MB} MB`)
    setBusy(true)
    try {
      onChange(await uploadImage(file))
    } catch (err) {
      setError(errorMessage(err, 'Upload failed'))
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const src = assetUrl(value)

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div
        className={`uploader${dragging ? ' is-dragging' : ''}`}
        style={{ aspectRatio: aspect }}
        onClick={() => !busy && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]) }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      >
        {src ? (
          <img src={src} alt="Card preview" />
        ) : (
          <div className="uploader__empty">
            <ImagePlus size={26} strokeWidth={1.4} />
            <span>{busy ? 'Uploading…' : 'Click or drop an image'}</span>
            <small>JPG, PNG, WEBP · max {MAX_MB} MB</small>
          </div>
        )}
        {busy && src && <div className="uploader__busy">Uploading…</div>}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden
             onChange={(e) => handleFile(e.target.files?.[0])} />
      {value && (
        <button type="button" className="btn btn--ghost btn--sm uploader__remove" onClick={() => onChange(null)}>
          <Trash2 size={14} /> Remove picture (use default artwork)
        </button>
      )}
      {error && <span className="field__error">{error}</span>}
    </div>
  )
}
