import { useMemo, useRef, useState } from 'react'
import { Check, Copy, ExternalLink, Eye, EyeOff, KeyRound, Pencil, Plus, Search, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { deleteCredential, importCredentials, listCredentials, revealPassword } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { useFetch } from '../../hooks/useFetch'
import { copyText, errorMessage, initials } from '../../utils/helpers'
import CredentialFormModal from '../../components/admin/CredentialFormModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorState, Spinner } from '../../components/common/Feedback'

const HIDE_AFTER_MS = 30000 // a revealed password hides itself again after 30 s

/** Admin → Logins: usernames and passwords for the group's apps, grouped by app. */
export default function LoginsPage() {
  const toast = useToast()
  const { data, loading, error, reload } = useFetch(() => listCredentials())
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)   // null closed · {app_name} new in app · credential edit
  const [deleting, setDeleting] = useState(null)
  const [revealed, setRevealed] = useState({})   // id -> password
  const [copied, setCopied] = useState('')       // `${id}:user|pw`
  const timers = useRef({})
  const fileRef = useRef(null)

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase()
    const items = (data || []).filter((c) => !q || [c.app_name, c.role, c.username, c.notes].some((v) => v?.toLowerCase().includes(q)))
    const map = new Map()
    items.forEach((c) => {
      const key = c.app_name
      if (!map.has(key)) map.set(key, { name: key, url: '', items: [] })
      const g = map.get(key)
      g.items.push(c)
      if (!g.url && c.login_url) g.url = c.login_url
    })
    return [...map.values()]
  }, [data, search])
  const appNames = useMemo(() => [...new Set((data || []).map((c) => c.app_name))], [data])

  const getPassword = async (c) => revealed[c.id] ?? (await revealPassword(c.id))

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
  const hide = (id) => setRevealed((r) => { const { [id]: _, ...rest } = r; return rest })

  const copy = async (c, what) => {
    try {
      await copyText(what === 'pw' ? await getPassword(c) : c.username)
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

      <div className="vault-grid">
        {groups.map((g, gi) => (
          <article key={g.name} className="vault" style={{ animationDelay: `${gi * 60}ms` }}>
            <header className="vault__head">
              <span className="vault__logo">{initials(g.name).slice(0, 2)}</span>
              <div className="vault__title">
                <h3>{g.name}</h3>
                <span className="muted">{g.items.length} login{g.items.length === 1 ? '' : 's'}</span>
              </div>
              {g.url && (
                <a className="btn btn--ghost btn--sm" href={g.url} target="_blank" rel="noreferrer" title={g.url}>
                  <ExternalLink size={14} /> Open
                </a>
              )}
              <button className="icon-btn" onClick={() => setEditing({ app_name: g.name, login_url: g.url, _new: true })}
                aria-label={`Add login to ${g.name}`} title="Add a login to this app"><Plus size={16} /></button>
            </header>

            <ul className="vault__list">
              {g.items.map((c) => (
                <li key={c.id} className="vault__item">
                  <div className="vault__role">
                    <strong>{c.role || 'Login'}</strong>
                    <div className="row-actions">
                      <button className="icon-btn icon-btn--xs" onClick={() => setEditing(c)} aria-label="Edit" title="Edit"><Pencil size={13} /></button>
                      <button className="icon-btn icon-btn--xs icon-btn--danger" onClick={() => setDeleting(c)} aria-label="Delete" title="Delete"><Trash2 size={13} /></button>
                    </div>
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
            </ul>
          </article>
        ))}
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