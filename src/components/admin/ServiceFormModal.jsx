import { useEffect, useState } from 'react'
import { Globe, Lock } from 'lucide-react'
import { createService, updateService } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { SERVICE_COLORS } from '../../constants/serviceColors'
import { SERVICE_ICONS, iconKey } from '../../constants/serviceIcons'
import { errorMessage } from '../../utils/helpers'
import ServiceCard from '../cards/ServiceCard'
import ImageUploader from '../common/ImageUploader'
import Modal from '../common/Modal'

const isUrl = (v) => /^https?:\/\/\S+$/i.test((v || '').trim())

const blank = (deptId) => ({
  department_id: deptId ? Number(deptId) : '', name: '', description: '', image_url: null,
  open_mode: 'embed', sort_order: 0, is_active: true, accent: 'sky',
  // public link + its panel
  icon: 'app', public_url: '', public_title: '', public_subtitle: '', public_button: '',
  // back-end link
  backend_label: 'Admin back end access', backend_url: '',
})

// A saved service → the form's fields
const fromService = (s) => {
  const pub = s.links.find((l) => l.kind === 'property')
  const be = s.links.find((l) => l.kind === 'backend')
  return {
    ...blank(),
    ...s,
    accent: s.accent || 'sky',
    icon: iconKey(pub?.code),
    public_url: pub?.url || '',
    backend_label: be?.label || 'Admin back end access',
    backend_url: be?.url || '',
  }
}

// The form's fields → the links the API stores (a field left empty = no such link).
// The panel icon is kept in the public link's `code`.
const toLinks = (f) => {
  const links = []
  if (f.public_url.trim()) links.push({ kind: 'property', code: f.icon, label: '', url: f.public_url.trim() })
  if (f.backend_url.trim()) links.push({ kind: 'backend', code: '', label: f.backend_label.trim() || 'Admin back end access', url: f.backend_url.trim() })
  return links
}

/** Add / edit a service: its public link (panel) and/or its back-end link, with a live preview of the card. */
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

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.department_id) return setError('Choose a department')
    if (!form.public_url.trim() && !form.backend_url.trim()) return setError('Add a public link, a back-end link, or both')
    if (form.public_url.trim() && !isUrl(form.public_url)) return setError('Public link must start with http:// or https://')
    if (form.backend_url.trim() && !isUrl(form.backend_url)) return setError('Back-end link must start with http:// or https://')
    const payload = {
      department_id: Number(form.department_id), name: form.name.trim(), description: form.description.trim(),
      image_url: form.image_url || null, open_mode: form.open_mode, sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active, accent: form.accent === 'sky' ? '' : form.accent, // sky = default, saved as ''
      public_title: form.public_title.trim(), public_subtitle: form.public_subtitle.trim(), public_button: form.public_button.trim(),
      links: toLinks(form),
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

  // What the card will look like, updated as you type
  const previewService = { ...form, id: 0, links: toLinks(form).map((l, i) => ({ ...l, id: i + 1 })) }

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${service.name}` : 'Add service'} width={1080}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="svc-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <div className="svc-editor">
        <form id="svc-form" className="form" onSubmit={submit}>
          <div className="form__row">
            <label className="field"><span className="field__label">Department *</span>
              <select value={form.department_id} onChange={set('department_id')} required>
                <option value="">Choose…</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select></label>
            <label className="field"><span className="field__label">Service name *</span>
              <input value={form.name} onChange={set('name')} required maxLength={150} placeholder="e.g. The Maxwell Reserve — In-Room Dining" /></label>
          </div>
          <label className="field"><span className="field__label">Short description</span>
            <input value={form.description} onChange={set('description')} placeholder="e.g. Staff console for in-room dining QR orders." /></label>

          {/* 1 · Public link */}
          <fieldset className="link-section">
            <legend><span className="link-section__num">1</span> Public link <span className="muted">— the big panel (optional: leave empty for a back-end-only service)</span></legend>
            <label className="field"><span className="field__label"><Globe size={13} className="inline-icon" /> Public URL</span>
              <input type="url" value={form.public_url} onChange={set('public_url')} placeholder="https://ai.thegarchagroup.com/ird-qr-app" /></label>
            <div className="field">
              <span className="field__label">Panel icon</span>
              <div className="icon-picker" role="radiogroup" aria-label="Panel icon">
                {Object.entries(SERVICE_ICONS).map(([key, { name, Icon }]) => (
                  <label key={key} className={`icon-picker__opt${form.icon === key ? ' is-on' : ''}`} title={name}>
                    <input type="radio" name="icon" value={key} checked={form.icon === key} onChange={set('icon')} />
                    <Icon size={22} strokeWidth={1.75} /><span>{name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="form__row">
              <label className="field"><span className="field__label">Panel title</span>
                <input value={form.public_title} onChange={set('public_title')} maxLength={150} placeholder={form.name || 'Same as the service name'} /></label>
              <label className="field"><span className="field__label">Button text</span>
                <input value={form.public_button} onChange={set('public_button')} maxLength={60} placeholder="Launch" /></label>
            </div>
            <label className="field"><span className="field__label">Line under the title</span>
              <input value={form.public_subtitle} onChange={set('public_subtitle')} maxLength={300} placeholder="e.g. In-Room Dining QR" /></label>
          </fieldset>

          {/* 2 · Back-end link */}
          <fieldset className="link-section link-section--backend">
            <legend><span className="link-section__num">2</span> Back-end link <span className="muted">— the row under the panel (optional)</span></legend>
            <div className="form__row">
              <label className="field"><span className="field__label"><Lock size={13} className="inline-icon" /> Back-end URL</span>
                <input type="url" value={form.backend_url} onChange={set('backend_url')} placeholder="https://ai.thegarchagroup.com/ird-qr-app/staff" /></label>
              <label className="field"><span className="field__label">Row label</span>
                <input value={form.backend_label} onChange={set('backend_label')} maxLength={150} placeholder="Admin back end access" /></label>
            </div>
          </fieldset>

          {/* Look */}
          <div className="field">
            <span className="field__label">Card colour</span>
            <div className="swatches">
              {Object.entries(SERVICE_COLORS).map(([key, c]) => (
                <label key={key} className={`swatch${form.accent === key ? ' is-on' : ''}`} title={c.name}>
                  <input type="radio" name="accent" value={key} checked={form.accent === key} onChange={set('accent')} />
                  <span className="swatch__dot" style={{ background: `linear-gradient(150deg, ${c.panel[0]}, ${c.panel[2]})` }} />
                  {c.name}
                </label>
              ))}
            </div>
          </div>
          <ImageUploader label="Logo (optional — initials are used if empty)" aspect="3 / 1" value={form.image_url}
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

        <aside className="svc-editor__preview">
          <span className="field__label">Preview</span>
          <ServiceCard service={previewService} preview />
        </aside>
      </div>
    </Modal>
  )
}