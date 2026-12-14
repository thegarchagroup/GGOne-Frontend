import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, Lock, LockOpen, RefreshCw } from 'lucide-react'
import { getRoster, unlockRoster } from '../api/rosterApi'
import { getDepartment } from '../api/portalApi'
import { errorMessage, timeAgo } from '../utils/helpers'
import { KINDS, addDays, fromIso, iso, kindOf, mondayOf, onNow, splitEntry } from '../utils/roster'
import Breadcrumbs from '../components/common/Breadcrumbs'
import { ErrorState, Spinner } from '../components/common/Feedback'

const PIN_KEY = 'tgg_roster_pin'           // remembered for this browser tab only
const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Reservations roster, read live from the Excel file in Dropbox. Needs the roster PIN. */
export default function RosterPage() {
  const { deptId } = useParams()
  const [dept, setDept] = useState(null)
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_KEY) || '')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('week')
  const [anchor, setAnchor] = useState(() => new Date())

  useEffect(() => { if (deptId) getDepartment(deptId).then(setDept).catch(() => {}) }, [deptId])

  const load = async (p = pin, refresh = false) => {
    setLoading(true)
    setError('')
    try {
      setData(await getRoster(p, refresh))
    } catch (err) {
      if (err.response?.status === 401) { lock(); return }
      setError(errorMessage(err, 'Could not load the roster'))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { if (pin) load(pin) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const lock = () => { sessionStorage.removeItem(PIN_KEY); setPin(''); setData(null) }
  const unlocked = (p) => { sessionStorage.setItem(PIN_KEY, p); setPin(p); load(p) }

  const crumbs = [{ label: 'Departments', to: '/' }, ...(dept ? [{ label: dept.name, to: `/departments/${dept.id}` }] : []), { label: 'Roster' }]

  if (!pin) {
    return (
      <div className="page">
        <Breadcrumbs items={crumbs} />
        <PinGate onUnlocked={unlocked} />
      </div>
    )
  }

  return (
    <div className="page page--wide roster">
      <Breadcrumbs items={crumbs} />
      <header className="page-head">
        <div>
          <p className="eyebrow">Reservations</p>
          <h1 className="page-title">Team roster</h1>
          {data?.source && (
            <p className="muted roster__source">
              Live from Dropbox · <b>{data.source.file}</b>
              {data.source.modified && <> · file changed {timeAgo(data.source.modified)}</>}
              {' · '}checked {timeAgo(data.source.fetched)}
            </p>
          )}
        </div>
        <div className="roster__head-actions">
          <button className="btn btn--ghost btn--sm" onClick={() => load(pin, true)} disabled={loading} title="Read the file from Dropbox again now">
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </button>
          <button className="btn btn--ghost btn--sm" onClick={lock} title="Lock the roster again"><Lock size={15} /> Lock</button>
        </div>
      </header>

      {loading && !data && <Spinner label="Reading the roster from Dropbox…" />}
      {error && <ErrorState message={error} onRetry={() => load(pin, true)} />}
      {data && <RosterView data={data} view={view} setView={setView} anchor={anchor} setAnchor={setAnchor} />}
    </div>
  )
}

/* ------------------------------------------------------------------ PIN */
function PinGate({ onUnlocked }) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const refs = useRef([])

  const submit = async (code) => {
    setBusy(true)
    setError('')
    try {
      await unlockRoster(code)
      onUnlocked(code)
    } catch (err) {
      setError(err.response?.status === 401 ? 'Wrong PIN, try again' : errorMessage(err))
      setDigits(['', '', '', ''])
      refs.current[0]?.focus()
    } finally {
      setBusy(false)
    }
  }
  const type = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = digits.map((x, j) => (j === i ? d : x))
    setDigits(next)
    if (d && i < 3) refs.current[i + 1]?.focus()
    if (next.every(Boolean)) submit(next.join(''))
  }
  const key = (i, e) => { if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus() }
  const paste = (e) => {
    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    if (p.length === 4) { e.preventDefault(); setDigits(p.split('')); submit(p) }
  }

  return (
    <div className={`pin-gate${error ? ' shake' : ''}`} key={error}>
      <span className="pin-gate__icon"><Lock size={26} /></span>
      <h2>Team roster</h2>
      <p className="muted">Enter the 4-digit roster PIN to view it.</p>
      <div className="pin-gate__boxes" onPaste={paste}>
        {digits.map((d, i) => (
          <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" autoComplete="off"
            type="password" maxLength={1} autoFocus={i === 0} disabled={busy} aria-label={`PIN digit ${i + 1}`}
            onChange={(e) => type(i, e.target.value)} onKeyDown={(e) => key(i, e)} />
        ))}
      </div>
      {error && <p className="form__error">{error}</p>}
      {busy && <p className="muted"><LockOpen size={14} className="inline-icon" /> Checking…</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ roster */
function RosterView({ data, view, setView, anchor, setAnchor }) {
  const today = iso(new Date())
  const days = useMemo(() => {
    if (view === 'week') {
      const mon = mondayOf(anchor)
      return Array.from({ length: 7 }, (_, i) => iso(addDays(mon, i)))
    }
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
    const n = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()
    return Array.from({ length: n }, (_, i) => iso(addDays(first, i)))
  }, [view, anchor])

  // people with anything on the visible days, in the roster's own order
  const people = data.people.filter((p) => days.some((d) => data.days[d]?.[p]))
  const step = (dir) => setAnchor((a) => (view === 'week' ? addDays(a, 7 * dir) : new Date(a.getFullYear(), a.getMonth() + dir, 1)))
  const range = view === 'week'
    ? `${fromIso(days[0]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} – ${fromIso(days[6]).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
    : anchor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const first = Object.keys(data.days)[0]
  const last = Object.keys(data.days).slice(-1)[0]

  return (
    <>
      <TodayStrip data={data} today={today} />

      <div className="roster__bar">
        <div className="segmented">
          {['week', 'month'].map((v) => (
            <label key={v} className={view === v ? 'is-on' : ''}>
              <input type="radio" name="roster-view" checked={view === v} onChange={() => setView(v)} />{v === 'week' ? 'Week' : 'Month'}
            </label>
          ))}
        </div>
        <div className="roster__nav">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>
          <strong>{range}</strong>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next"><ChevronRight size={18} /></button>
          <button className="btn btn--ghost btn--sm" onClick={() => setAnchor(new Date())}><CalendarDays size={14} /> Today</button>
        </div>
        <div className="roster__legend">
          {Object.entries(KINDS).filter(([k]) => k !== 'other').map(([k, v]) => (
            <span key={k} className={`roster-chip ${v.cls}`}>{v.label}</span>
          ))}
        </div>
      </div>

      {people.length === 0 ? (
        <p className="muted roster__empty">Nothing on the roster for these dates. The sheet covers {first} to {last}.</p>
      ) : (
        <div className={`roster-grid-wrap${view === 'month' ? ' is-month' : ''}`}>
          <table className="roster-grid">
            <thead>
              <tr>
                <th className="roster-grid__name">Team</th>
                {days.map((d) => {
                  const dt = fromIso(d)
                  return (
                    <th key={d} className={`${d === today ? 'is-today' : ''}${dt.getDay() % 6 === 0 ? ' is-weekend' : ''}`}>
                      <span>{DAY[(dt.getDay() + 6) % 7]}</span>
                      <b>{dt.getDate()}</b>
                      {view === 'week' && <small>{dt.toLocaleDateString(undefined, { month: 'short' })}</small>}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p}>
                  <th className="roster-grid__name">{p}</th>
                  {days.map((d) => {
                    const v = data.days[d]?.[p]
                    const k = kindOf(v)
                    const { main, note } = splitEntry(v)
                    return (
                      <td key={d} className={d === today ? 'is-today' : ''} title={v ? `${p} · ${fromIso(d).toDateString()}\n${v}` : ''}>
                        {v && (
                          <span className={`roster-chip ${KINDS[k].cls}`}>
                            <span className="roster-chip__main">{view === 'month' ? short(main, k) : main}</span>
                            {view === 'week' && note && <small>{note}</small>}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted roster__foot">To change the roster, edit the Excel file in Dropbox. The portal shows the change within 5 minutes, or straight away with <b>Refresh</b>.</p>
    </>
  )
}

const short = (main, kind) => (kind === 'shift' || kind === 'wfh' ? main.replace(/\s/g, '').replace(/:00/g, '') : main.split(/[\s(]/)[0])

function TodayStrip({ data, today }) {
  const entries = data.days[today]
  if (!entries) return null
  const now = new Date()
  return (
    <div className="roster-today">
      <span className="roster-today__label">Today</span>
      {data.people.filter((p) => entries[p]).map((p) => {
        const v = entries[p]
        const k = kindOf(v)
        const live = (k === 'shift' || k === 'wfh') && onNow(v, now)
        return (
          <span key={p} className={`roster-today__p ${KINDS[k].cls}${live ? ' is-live' : ''}`} title={v}>
            {live && <span className="roster-today__dot" />}<b>{p}</b> {splitEntry(v).main}
          </span>
        )
      })}
    </div>
  )
}