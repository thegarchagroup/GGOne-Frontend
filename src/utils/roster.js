// Roster helpers: dates and what kind of entry a cell is (for colours)

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7))

export const KINDS = {
  shift: { label: 'Working', cls: 'k-shift' },
  wfh: { label: 'Working from home', cls: 'k-wfh' },
  off: { label: 'Off', cls: 'k-off' },
  ph: { label: 'Public holiday', cls: 'k-ph' },
  oil: { label: 'Off in lieu', cls: 'k-oil' },
  leave: { label: 'Leave (AL / UL)', cls: 'k-leave' },
  mc: { label: 'Medical leave', cls: 'k-mc' },
  other: { label: 'Other', cls: 'k-other' },
}

/** What kind of entry is "09:00-18:00(WFH)", "OFF", "AL(1/2 day)", "MC", "OIL(NDP)"… */
export function kindOf(value) {
  const v = (value || '').trim().toUpperCase()
  if (!v) return null
  if (/^OFF\b/.test(v)) return 'off'
  if (/^MC\b/.test(v)) return 'mc'
  if (/^PH\b/.test(v)) return 'ph'
  if (/^OIL\b/.test(v)) return 'oil'
  if (/^(AL|UL|UPL)\b|^AL'/.test(v)) return 'leave'
  if (/\d{1,2}[:.]?\d{0,2}\s*[-:]\s*\d/.test(v)) return /WFH/.test(v) ? 'wfh' : 'shift'
  return 'other'
}

/** Split "09:00-18:00(WFH)" into the time and the note in brackets */
export function splitEntry(value) {
  const m = (value || '').match(/^([^(]*)\((.*)\)\s*\)?$/)
  return m ? { main: m[1].trim(), note: m[2].trim() } : { main: (value || '').trim(), note: '' }
}

/** Is a "13:00-22:00" shift happening right now? */
export function onNow(value, now = new Date()) {
  const m = (value || '').match(/(\d{1,2})[:.]?(\d{2})\s*-\s*(\d{1,2})[:.]?(\d{2})/)
  if (!m) return false
  const mins = now.getHours() * 60 + now.getMinutes()
  const a = +m[1] * 60 + +m[2]
  const b = +m[3] * 60 + +m[4]
  return b > a ? mins >= a && mins < b : mins >= a || mins < b
}