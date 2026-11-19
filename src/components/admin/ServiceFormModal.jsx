import { useEffect, useState } from 'react'
import { createService, updateService } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../utils/helpers'
import ImageUploader from '../common/ImageUploader'
import Modal from '../common/Modal'

const blank = (deptId) => ({
  department_id: deptId ? Number(deptId) : '', name: '', description: '', url: '',
  image_url: null, open_mode: 'embed', sort_order: 0, is_active: true,
})

/** Map a web app to a department: just its link plus an optional card picture. */
export default function ServiceFormModal({ open, service, departments, defaultDepartmentId, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!service
  const [form, setForm] = useState(blank())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(service ? { ...service } : blank(defaultDepartmentId))
  }, [open, service, defaultDepartmentId])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.department_id) return setError('Choose a department')
    if (!/^https?:\/\/\S+$/i.test(form.url.trim())) return setError('Link must start with http:// or https://')
    const payload = {
      department_id: Number(form.department_id), name: form.name.trim(), description: form.description,
      url: form.url.trim(), image_url: form.image_url || null, open_mode: form.open_mode,
      sort_order: Number(form.sort_order) || 0, is_active: form.is_active,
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
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${service.name}` : 'Add service'} width={640}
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
            <input value={form.name} onChange={set('name')} required maxLength={150} placeholder="e.g. In-Room Dining" /></label>
        </div>
        <label className="field"><span className="field__label">Link *</span>
          <input type="url" value={form.url} onChange={set('url')} required placeholder="https://ai.thegarchagroup.com/…" /></label>
        <label className="field"><span className="field__label">Short description</span>
          <textarea rows={2} value={form.description} onChange={set('description')} /></label>

        <ImageUploader label="Service card picture" value={form.image_url}
          onChange={(url) => setForm((f) => ({ ...f, image_url: url }))} />

        <div className="field">
          <span className="field__label">How it opens</span>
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
          <small className="muted">Use "Full page" for apps that refuse to load inside another page.</small>
        </div>

        <div className="form__row form__row--toggles">
          <label className="field field--narrow"><span className="field__label">Order</span>
            <input type="number" value={form.sort_order} onChange={set('sort_order')} /></label>
          <label className="switch"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
            <span className="switch__track" /><span>Visible to users</span></label>
        </div>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}
