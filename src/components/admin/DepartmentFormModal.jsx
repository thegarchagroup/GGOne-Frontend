import { useEffect, useState } from 'react'
import { createDepartment, updateDepartment } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../utils/helpers'
import ImageUploader from '../common/ImageUploader'
import Modal from '../common/Modal'

const BLANK = { name: '', description: '', image_url: null, sort_order: 0, is_active: true }

export default function DepartmentFormModal({ open, department, nextOrder = 0, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!department
  const [form, setForm] = useState(BLANK)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(department ? { ...department } : { ...BLANK, sort_order: nextOrder })
  }, [open, department, nextOrder])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {
      name: form.name.trim(), description: form.description, image_url: form.image_url || null,
      sort_order: Number(form.sort_order) || 0, is_active: form.is_active,
    }
    setBusy(true)
    try {
      editing ? await updateDepartment(department.id, payload) : await createDepartment(payload)
      toast.success(editing ? 'Department updated' : 'Department added')
      onSaved()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${department.name}` : 'Add department'} width={600}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="dept-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="dept-form" className="form" onSubmit={submit}>
        <ImageUploader label="Department card picture" aspect="4 / 3" value={form.image_url}
          onChange={(url) => setForm((f) => ({ ...f, image_url: url }))} />
        <div className="form__row">
          <label className="field"><span className="field__label">Name *</span>
            <input value={form.name} onChange={set('name')} required maxLength={100} /></label>
          <label className="field field--narrow"><span className="field__label">Order</span>
            <input type="number" value={form.sort_order} onChange={set('sort_order')} /></label>
        </div>
        <label className="field"><span className="field__label">Short description</span>
          <textarea rows={2} value={form.description} onChange={set('description')} /></label>
        <label className="switch"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
          <span className="switch__track" /><span>Visible to users</span></label>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}
