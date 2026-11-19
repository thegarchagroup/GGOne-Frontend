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
