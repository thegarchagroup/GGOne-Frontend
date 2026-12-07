import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Building, Link2, Lock, Trash2 } from 'lucide-react'
import { createService, updateService } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { HOTELS } from '../../constants/hotels'
import { errorMessage } from '../../utils/helpers'
import ImageUploader from '../common/ImageUploader'
import Modal from '../common/Modal'

const isUrl = (v) => /^https?:\/\/\S+$/i.test((v || '').trim())

let tmpKey = 0
const newTile = (over = {}) => ({ _key: `n${tmpKey++}`, code: '', label: '', url: '', ...over })

const blank = (deptId) => ({
  department_id: deptId ? Number(deptId) : '', name: '', description: '', image_url: null,
  open_mode: 'embed', sort_order: 0, is_active: true,
  tiles: [newTile()], backend_label: 'Back end access', backend_url: '',
})

// Split a saved service into the two sections of the form
const fromService = (s) => {
  const backend = s.links.find((l) => l.kind === 'backend')
  const tiles = s.links.filter((l) => l.kind === 'property').map((l) => ({ ...l, _key: `e${l.id}` }))
  return {
    ...s,
    tiles: tiles.length ? tiles : [newTile()],
    backend_label: backend?.label || 'Back end access',
    backend_url: backend?.url || '',
  }
}

/**
 * Add / edit a service. Every service asks for both:
 *  - Open view: one or more hotel tiles (MX / SH / VB …), or a single link
 *  - Back end access: one link, shown as the row under the tiles
 */
export default function ServiceFormModal({ open, service, departments, defaultDepartmentId, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!service
  const [form, setForm] = useState(blank())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(service ? fromService(service) : blank(defaultDepartmentId))
  }, [open, service, defaultDepartmentId])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  // ---- open-view tiles
  const setTile = (key, patch) => setForm((f) => ({ ...f, tiles: f.tiles.map((t) => (t._key === key ? { ...t, ...patch } : t)) }))
  const removeTile = (key) => setForm((f) => ({ ...f, tiles: f.tiles.filter((t) => t._key !== key) }))
  const moveTile = (i, dir) => setForm((f) => {
    const tiles = [...f.tiles]
    const j = i + dir
    if (j < 0 || j >= tiles.length) return f
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
    return { ...f, tiles }
  })
  const addTile = (over) => setForm((f) => {
    // Replace the empty starter row instead of stacking a second blank one
    const tiles = f.tiles.length === 1 && !f.tiles[0].url && !f.tiles[0].label && !f.tiles[0].code ? [] : f.tiles
    return { ...f, tiles: [...tiles, newTile(over)] }
  })
  const hasHotel = (code) => form.tiles.some((t) => t.code === code)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.department_id) return setError('Choose a department')
    if (form.tiles.length === 0) return setError('Add at least one open-view link')
    const bad = form.tiles.findIndex((t) => !isUrl(t.url))
    if (bad >= 0) return setError(`Open view link ${bad + 1}: URL must start with http:// or https://`)
    if (!isUrl(form.backend_url)) return setError('Back end access: URL must start with http:// or https://')

    const payload = {
      department_id: Number(form.department_id), name: form.name.trim(), description: form.description,
      image_url: form.image_url || null, open_mode: form.open_mode, sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
      links: [
        ...form.tiles.map(({ code, label, url }) => ({ kind: 'property', code, label, url: url.trim() })),
        { kind: 'backend', label: form.backend_label.trim() || 'Back end access', url: form.backend_url.trim() },
      ],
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

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${service.name}` : 'Add service'} width={760}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="svc-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="svc-form" className="form" onSubmit={submit}>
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

        {/* 1 · Open view */}
        <fieldset className="link-section">
          <legend><span className="link-section__num">1</span> Open view <span className="muted">— the hotel tiles on the card</span></legend>
          <div className="quick-add">
            {HOTELS.map((h) => (
              <button key={h.code} type="button" className="quick-add__btn" disabled={hasHotel(h.code)}
                onClick={() => addTile({ code: h.code, label: h.label })}>
                <Building size={14} /> {h.code} · {h.label}
              </button>
            ))}
            <button type="button" className="quick-add__btn" onClick={() => addTile()}>
              <Link2 size={14} /> Other link
            </button>
          </div>
          <div className="link-list">
            {form.tiles.map((t, i) => (
              <div key={t._key} className="link-row">
                <div className="link-row__top">
                  <input className="link-row__code" value={t.code} maxLength={4} placeholder="MX" aria-label="Short code"
                    onChange={(e) => setTile(t._key, { code: e.target.value.toUpperCase() })} />
                  <input value={t.label} maxLength={150} aria-label="Label" placeholder="e.g. Maxwell Reserve"
                    onChange={(e) => setTile(t._key, { label: e.target.value })} />
                  <div className="link-row__tools">
                    <button type="button" className="icon-btn" onClick={() => moveTile(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
                    <button type="button" className="icon-btn" onClick={() => moveTile(i, 1)} disabled={i === form.tiles.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => removeTile(t._key)} disabled={form.tiles.length === 1} aria-label="Remove"><Trash2 size={14} /></button>
                  </div>
                </div>
                <input type="url" value={t.url} placeholder="Open view URL — https://ai.thegarchagroup.com/…" aria-label="Open view URL" required
                  onChange={(e) => setTile(t._key, { url: e.target.value })} />
              </div>
            ))}
          </div>
          <small className="muted">One tile per hotel (up to 3 per row). For an app with a single open view, use one tile and leave the code empty.</small>
        </fieldset>

        {/* 2 · Back end */}
        <fieldset className="link-section link-section--backend">
          <legend><span className="link-section__num">2</span> Back end access <span className="muted">— the row under the tiles</span></legend>
          <div className="link-row link-row--backend">
            <div className="link-row__top">
              <Lock size={16} className="link-row__lock" />
              <input value={form.backend_label} onChange={set('backend_label')} maxLength={150} aria-label="Back end label" placeholder="Back end access" />
            </div>
            <input type="url" value={form.backend_url} onChange={set('backend_url')} required aria-label="Back end URL"
              placeholder="Back end URL — https://ai.thegarchagroup.com/…" />
          </div>
        </fieldset>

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
          <label className="switch"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
            <span className="switch__track" /><span>Show in portal</span></label>
        </div>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}