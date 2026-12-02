import { API_URL } from '../config/env'

/** Uploaded pictures are stored as "/uploads/x.jpg" (relative to the API); external URLs pass through. */
export function assetUrl(path) {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

/** Turns an axios error into a readable message. */
export function errorMessage(err, fallback = 'Something went wrong') {
  const detail = err?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => `${d.loc?.slice(-1)[0] ?? ''}: ${d.msg}`.replace(/^: /, '')).join(', ')
  }
  if (err?.message === 'Network Error') return 'Cannot reach the server'
  return fallback
}

export function hostOf(url) {
  try {
    return new URL(url).host + new URL(url).pathname.replace(/\/$/, '')
  } catch {
    return url
  }
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'
}

/** API timestamps are UTC without a zone marker; treat them as UTC. */
export function toDate(iso) {
  if (!iso) return null
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`)
}

export function timeAgo(iso) {
  const d = toDate(iso)
  if (!d) return ''
  const s = Math.round((Date.now() - d.getTime()) / 1000)
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const days = Math.round(h / 24)
  return days < 7 ? `${days} d ago` : d.toLocaleDateString()
}

/** Clipboard copy with a fallback for non-HTTPS pages. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}