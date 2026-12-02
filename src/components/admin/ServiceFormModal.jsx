import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Building, Eye, EyeOff, Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { createService, updateService } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { HOTELS } from '../../constants/hotels'
import { errorMessage } from '../../utils/helpers'
import ImageUploader from '../common/ImageUploader'
import Modal from '../common/Modal'

// One control for two stored flags: is_active (hidden from all) and admin_only (admins only)
const VISIBILITY = [
  { value: 'public', label: 'Public', icon: Eye, hint: 'Everyone who opens the portal link sees it.' },
  { value: 'admin', label: 'Admin only', icon: ShieldCheck, hint: 'Only visible when signed in as admin.' },
  { value: 'hidden', label: 'Hidden', icon: EyeOff, hint: 'Nobody sees it in the portal; it stays here in the console.' },
]
const toVisibility = (s) => (!s.is_active ? 'hidden' : s.admin_only ? 'admin' : 'public')
const fromVisibility = (v) => ({ is_active: v !== 'hidden', admin_only: v === 'admin' })

let tmpKey = 0
const newLink = (over = {}) => ({ _key: `n${tmpKey++}`, kind: 'property', code: '', label: '', url: '', admin_only: false, ...over })

const blank = (deptId) => ({
  department_id: deptId ? Number(deptId) : '', name: '', description: '', image_url: null,
  open_mode: 'embed', sort_order: 0, visibility: 'public', links: [newLink()],
})

/** Add / edit a service: its card details, who can see it, and its buttons (hotel tiles + back-end rows). */
export default function ServiceFormModal({ open, service, departments, defaultDepartmentId, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!service
  const [form, setForm] = useState(blank())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(service
      ? { ...service, visibility: toVisibility(service), links: service.links.map((l) => ({ ...l, _key: `e${l.id}` })) }
      : blank(defaultDepartmentId))
  }, [open, service, defaultDepartmentId])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  // ---- links editor
  const setLink = (key, patch) => setForm((f) => ({ ...f, links: f.links.map((l) => (l._key === key ? { ...l, ...patch } : l)) }))
  const removeLink = (key) => setForm((f) => ({ ...f, links: f.links.filter((l) => l._key !== key) }))
  const moveLink = (i, dir) => setForm((f) => {
    const links = [...f.links]
    const j = i + dir
    if (j < 0 || j >= links.length) return f
    ;[links[i], links[j]] = [links[j], links[i]]
    return { ...f, links }
  })
  const addLink = (over) => setForm((f) => {
    // Replace the empty starter row instead of stacking a second blank one
    const links = f.links.length === 1 && !f.links[0].url && !f.links[0].label && !f.links[0].code ? [] : f.links
    return { ...f, links: [...links, newLink(over)] }
  })
  const hasHotel = (code) => form.links.some((l) => l.kind === 'property' && l.code === code)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.department_id) return setError('Choose a department')
    if (form.links.length === 0) return setError('Add at least one link')
    const bad = form.links.findIndex((l) => !/^https?:\/\/\S+$/i.test(l.url.trim()))
    if (bad >= 0) return setError(`Link ${bad + 1}: URL must start with http:// or https://`)
    const payload = {
      department_id: Number(form.department_id), name: form.name.trim(), description: form.description,
      image_url: form.image_url || null, open_mode: form.open_mode, sort_order: Number(form.sort_order) || 0,
      ...fromVisibility(form.visibility),
      links: form.links.map(({ kind, code, label, url, admin_only }) => ({ kind, code, label, url: url.trim(), admin_only })),
    }
    setBusy(true)
    try {
      editing ? await updateService(service.id, payload) : await createService(payload)
      toast.success(editing ? 'Service updated' : 'Service added')
      onSaved()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const vis = VISIBILITY.find((v) => v.value === form.visibility)

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${service.name}` : 'Add service'} width={760}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="svc-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="svc-form" className="form" onSubmit={submit}>
        {/* Who can see it */}
        <div className="field">
          <span className="field__label">Who can see this service</span>
          <div className="vis-picker">
            {VISIBILITY.map(({ value, label, icon: Icon }) => (
              <label key={value} className={`vis-picker__opt vis-picker__opt--${value}${form.visibility === value ? ' is-on' : ''}`}>
                <input type="radio" name="visibility" value={value} checked={form.visibility === value} onChange={set('visibility')} />
                <Icon size={16} /> {label}
              </label>
            ))}
          </div>
          <small className="muted">{vis.hint}</small>
        </div>

        <div className="form__row">
          <label className="field"><span className="field__label">Department *</span>
            <select value={form.department_id} onChange={set('department_id')} required>
              <option value="">Choose…</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select></label>
          <label className="field"><span className="field__label">Service name *</span>
            <input value={form.name} onChange={set('name')} required maxLength={150} placeholder="e.g. RPM" /></label>
        </div>
        <label className="field"><span className="field__label">Short description</span>
          <input value={form.description} onChange={set('description')} placeholder="e.g. Engineering maintenance tracker" /></label>

        {/* Buttons on the card */}
        <div className="field">
          <span className="field__label">Links on the card</span>
          <div className="quick-add">
            {HOTELS.map((h) => (
              <button key={h.code} type="button" className="quick-add__btn" disabled={hasHotel(h.code)}
                onClick={() => addLink({ kind: 'property', code: h.code, label: h.label })}>
                <Building size={14} /> {h.code} · {h.label}
              </button>
            ))}
            <button type="button" className="quick-add__btn"
              onClick={() => addLink({ kind: 'backend', label: 'Back end access', admin_only: true })}>
              <Lock size={14} /> Back end access
            </button>
            <button type="button" className="quick-add__btn" onClick={() => addLink()}>
              <Plus size={14} /> Other link
            </button>
          </div>

          <div className="link-list">
            {form.links.map((l, i) => (
              <div key={l._key} className={`link-row${l.kind === 'backend' ? ' link-row--backend' : ''}`}>
                <div className="link-row__top">
                  <select value={l.kind} onChange={(e) => setLink(l._key, { kind: e.target.value })} aria-label="Link type">
                    <option value="property">Hotel tile</option>
                    <option value="backend">Back-end row</option>
                  </select>
                  {l.kind === 'property' && (
                    <input className="link-row__code" value={l.code} maxLength={4} placeholder="MX" aria-label="Short code"
                      onChange={(e) => setLink(l._key, { code: e.target.value.toUpperCase() })} />
                  )}
                  <input value={l.label} maxLength={150} aria-label="Label"
                    placeholder={l.kind === 'backend' ? 'Back end access' : 'e.g. Maxwell Reserve'}
                    onChange={(e) => setLink(l._key, { label: e.target.value })} />
                  <div className="link-row__tools">
                    <button type="button" className="icon-btn" onClick={() => moveLink(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
                    <button type="button" className="icon-btn" onClick={() => moveLink(i, 1)} disabled={i === form.links.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => removeLink(l._key)} disabled={form.links.length === 1} aria-label="Remove link"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="link-row__bottom">
                  <input type="url" value={l.url} placeholder="https://ai.thegarchagroup.com/…" aria-label="URL" required
                    onChange={(e) => setLink(l._key, { url: e.target.value })} />
                  <label className="switch switch--sm" title="Only visible when signed in as admin">
                    <input type="checkbox" checked={l.admin_only} onChange={(e) => setLink(l._key, { admin_only: e.target.checked })} />
                    <span className="switch__track" /><span>Admin only</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
          <small className="muted">Hotel tiles show side by side (up to 3 per row); back-end rows sit underneath. Each link can be made admin-only.</small>
        </div>

        <ImageUploader label="Logo / card picture (optional — the first letter is used if empty)" aspect="3 / 1" value={form.image_url}
          onChange={(url) => setForm((f) => ({ ...f, image_url: url }))} />

        <div className="form__row form__row--toggles">
          <div className="field">
            <span className="field__label">How links open</span>
            <div className="segmented">
              <label className={form.open_mode === 'embed' ? 'is-on' : ''}>
                <input type="radio" name="open_mode" value="embed" checked={form.open_mode === 'embed'} onChange={set('open_mode')} />
                Inside the portal
              </label>
              <label className={form.open_mode === 'same_tab' ? 'is-on' : ''}>
                <input type="radio" name="open_mode" value="same_tab" checked={form.open_mode === 'same_tab'} onChange={set('open_mode')} />
                Full page, same tab
              </label>
            </div>
          </div>
          <label className="field field--narrow"><span className="field__label">Order</span>
            <input type="number" value={form.sort_order} onChange={set('sort_order')} /></label>
        </div>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}