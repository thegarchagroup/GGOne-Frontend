import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronDown, Copy, ExternalLink, Eye, EyeOff, KeyRound, Pencil, Plus, Search, ShieldCheck, Trash2, Upload, X,
} from 'lucide-react'
import { deleteCredential, importCredentials, listCredentials, revealPassword } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { useFetch } from '../../hooks/useFetch'
import { copyText, errorMessage, initials } from '../../utils/helpers'
import CredentialFormModal from '../../components/admin/CredentialFormModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorState, Spinner } from '../../components/common/Feedback'

const HIDE_AFTER_MS = 30000 // a revealed password hides itself again after 30 s

// Keycard colours, picked from the app name so each app always gets the same one
const CARD_COLORS = [
  ['#76abe2', '#4f89c8'], ['#1a56a6', '#0a2f62'], ['#4b7fb8', '#2b5a8f'],
  ['#2a8a93', '#0d5560'], ['#5a6fb0', '#34437e'], ['#5b6b85', '#2b3647'],
]
const colorOf = (name) => CARD_COLORS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % CARD_COLORS.length]

/** Smooth morph between collapsed and open cards where the browser supports it. */
const withTransition = (fn) => {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !reduce) document.startViewTransition(fn)
  else fn()
}

/**
 * Admin → Logins. Each app is a keycard of the same size; click one to open it full width
 * with all of its logins, click again (or ✕ / Esc) to close it.
 */
export default function LoginsPage() {
  const toast = useToast()
  const { data, loading, error, reload } = useFetch(() => listCredentials())
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(null)         // app name that is open
  const [editing, setEditing] = useState(null)   // null closed · {app_name} new in app · credential edit
  const [deleting, setDeleting] = useState(null)
  const [revealed, setRevealed] = useState({})   // id -> password
  const [copied, setCopied] = useState('')       // `${id}:user|pw`
  const timers = useRef({})
  const fileRef = useRef(null)
  const openRef = useRef(null)

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase()
    const items = (data || []).filter((c) => !q || [c.app_name, c.role, c.username, c.notes].some((v) => v?.toLowerCase().includes(q)))
    const map = new Map()
    items.forEach((c) => {
      if (!map.has(c.app_name)) map.set(c.app_name, { name: c.app_name, url: '', items: [] })
      const g = map.get(c.app_name)
      g.items.push(c)
      if (!g.url && c.login_url) g.url = c.login_url
    })
    return [...map.values()]
  }, [data, search])
  const appNames = useMemo(() => [...new Set((data || []).map((c) => c.app_name))], [data])

  // A search that leaves one app opens it; Esc closes the open app
  useEffect(() => { if (search.trim() && groups.length === 1) setOpen(groups[0].name) }, [search, groups])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && open && !editing && !deleting) toggle(open) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  useEffect(() => { if (open) openRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [open])

  const toggle = (name) => withTransition(() => setOpen((cur) => (cur === name ? null : name)))

  const hide = (id) => setRevealed((r) => { const { [id]: _, ...rest } = r; return rest })
  const toggleReveal = async (c) => {
    if (revealed[c.id] !== undefined) return hide(c.id)
    try {
      const pw = await revealPassword(c.id)
      setRevealed((r) => ({ ...r, [c.id]: pw }))
      clearTimeout(timers.current[c.id])
      timers.current[c.id] = setTimeout(() => hide(c.id), HIDE_AFTER_MS)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  const copy = async (c, what) => {
    try {
      await copyText(what === 'pw' ? revealed[c.id] ?? (await revealPassword(c.id)) : c.username)
      setCopied(`${c.id}:${what}`)
      setTimeout(() => setCopied(''), 1500)
    } catch (err) {
      toast.error(errorMessage(err, 'Copy failed'))
    }
  }
  const remove = async () => {
    try {
      await deleteCredential(deleting.id)
      toast.success('Login deleted')
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  // Import a JSON file: [{ app_name, role, username, password, login_url?, notes? }, …]
  const importFile = async (file) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const items = Array.isArray(parsed) ? parsed : parsed.items
      if (!Array.isArray(items) || items.length === 0) throw new Error('No logins found in this file')
      const { added, skipped } = await importCredentials(items)
      toast.success(`Imported ${added} login${added === 1 ? '' : 's'}${skipped ? ` · ${skipped} already existed` : ''}`)
      reload()
    } catch (err) {
      toast.error(err instanceof SyntaxError ? 'That file is not valid JSON' : errorMessage(err, err.message))
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const CopyBtn = ({ c, what, label }) => (
    <button type="button" className={`icon-btn icon-btn--xs${copied === `${c.id}:${what}` ? ' is-done' : ''}`}
      onClick={() => copy(c, what)} aria-label={`Copy ${label}`} title={`Copy ${label}`}>
      {copied === `${c.id}:${what}` ? <Check size={13} /> : <Copy size={13} />}
    </button>
  )

  return (
    <section>
      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search app, role or username" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn btn--ghost" onClick={() => fileRef.current?.click()} title="Import a .json file of logins">
          <Upload size={16} /> Import
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
        <button className="btn btn--primary" onClick={() => setEditing({})}>
          <Plus size={16} /> Add login
        </button>
      </div>
      <p className="muted toolbar__note admins-note">
        <ShieldCheck size={14} className="inline-icon" /> Only signed-in admins can see this page. Passwords are stored encrypted,
        stay hidden until you click the eye, and every reveal is recorded in the Activity Log.
      </p>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && groups.length === 0 && (
        <EmptyState icon={KeyRound} title={search ? 'No matching logins' : 'No logins saved yet'}
          action={!search && <button className="btn btn--primary" onClick={() => setEditing({})}><Plus size={16} /> Add login</button>}>
          {search ? 'Try a different search.' : 'Save the usernames and passwords for your apps here, or import a file.'}
        </EmptyState>
      )}

      <div className="keycards">
        {groups.map((g, gi) => {
          const [c1, c2] = colorOf(g.name)
          const isOpen = open === g.name
          const style = { '--k1': c1, '--k2': c2, viewTransitionName: `keycard-${gi}`, animationDelay: `${gi * 60}ms` }
          const roles = g.items.map((c) => c.role || c.username)

          if (!isOpen) {
            return (
              <button key={g.name} type="button" className="keycard" style={style} onClick={() => toggle(g.name)}
                aria-expanded="false" aria-label={`${g.name}, ${g.items.length} logins. Open`}>
                <span className="keycard__stripe" aria-hidden="true" />
                <span className="keycard__shine" aria-hidden="true" />
                <span className="keycard__top">
                  <span className="keycard__chip" aria-hidden="true"><span /><span /><span /></span>
                  <span className="keycard__count">{g.items.length} {g.items.length === 1 ? 'login' : 'logins'}</span>
                </span>
                <span className="keycard__name">{g.name}</span>
                <span className="keycard__bottom">
                  <span className="keycard__roles">
                    {roles.slice(0, 3).map((r, i) => <span key={i} className="keycard__role">{r}</span>)}
                    {roles.length > 3 && <span className="keycard__role keycard__role--more">+{roles.length - 3}</span>}
                  </span>
                  <span className="keycard__go"><ChevronDown size={18} /></span>
                </span>
              </button>
            )
          }

          return (
            <article key={g.name} ref={openRef} className="keycard-open" style={style} aria-expanded="true">
              <header className="keycard-open__head">
                <span className="keycard__stripe" aria-hidden="true" />
                <span className="keycard-open__logo">{initials(g.name).slice(0, 2)}</span>
                <div className="keycard-open__title">
                  <h3>{g.name}</h3>
                  <span>{g.items.length} {g.items.length === 1 ? 'login' : 'logins'}{g.url ? ' · ' : ''}{g.url && <a href={g.url} target="_blank" rel="noreferrer">{g.url.replace(/^https?:\/\//, '')}</a>}</span>
                </div>
                <div className="keycard-open__actions">
                  {g.url && (
                    <a className="btn btn--light btn--sm" href={g.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open app</a>
                  )}
                  <button className="btn btn--light btn--sm" onClick={() => setEditing({ app_name: g.name, login_url: g.url, _new: true })}>
                    <Plus size={14} /> Add login
                  </button>
                  <button className="keycard-open__close" onClick={() => toggle(g.name)} aria-label="Close" title="Close (Esc)"><X size={18} /></button>
                </div>
              </header>

              <ul className="cred-grid">
                {g.items.map((c, i) => (
                  <li key={c.id} className="cred" style={{ animationDelay: `${120 + i * 60}ms` }}>
                    <div className="cred__head">
                      <span className="cred__avatar">{initials(c.role || c.username).slice(0, 2)}</span>
                      <strong>{c.role || 'Login'}</strong>
                      <span className="cred__tools">
                        <button className="icon-btn icon-btn--xs" onClick={() => setEditing(c)} aria-label="Edit" title="Edit"><Pencil size={13} /></button>
                        <button className="icon-btn icon-btn--xs icon-btn--danger" onClick={() => setDeleting(c)} aria-label="Delete" title="Delete"><Trash2 size={13} /></button>
                      </span>
                    </div>
                    <div className="vault__field">
                      <span className="vault__key">User</span>
                      <code>{c.username}</code>
                      <CopyBtn c={c} what="user" label="username" />
                    </div>
                    <div className="vault__field">
                      <span className="vault__key">Pass</span>
                      <code className={revealed[c.id] !== undefined ? 'is-shown' : 'is-masked'}>
                        {revealed[c.id] !== undefined ? revealed[c.id] : '••••••••••'}
                      </code>
                      <button type="button" className="icon-btn icon-btn--xs" onClick={() => toggleReveal(c)}
                        aria-label={revealed[c.id] !== undefined ? 'Hide password' : 'Show password'}
                        title={revealed[c.id] !== undefined ? 'Hide' : 'Show (hides again after 30 s)'}>
                        {revealed[c.id] !== undefined ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <CopyBtn c={c} what="pw" label="password" />
                    </div>
                    {c.notes && <p className="vault__notes">{c.notes}</p>}
                  </li>
                ))}
                <li>
                  <button type="button" className="cred cred--add" onClick={() => setEditing({ app_name: g.name, login_url: g.url, _new: true })}>
                    <Plus size={18} /> Add another {g.name} login
                  </button>
                </li>
              </ul>
            </article>
          )
        })}
      </div>

      <CredentialFormModal
        open={editing !== null}
        credential={editing}
        defaultApp={editing?.app_name}
        appNames={appNames}
        onClose={() => setEditing(null)}
        onSaved={reload}
      />
      <ConfirmDialog open={!!deleting} title="Delete login"
        message={deleting && `Delete the ${deleting.role || deleting.username} login for ${deleting.app_name}? This can't be undone.`}
        onConfirm={remove} onClose={() => setDeleting(null)} />
    </section>
  )
}