import { useEffect, useState } from 'react'
import { createUser, updateUser } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../utils/helpers'
import Modal from '../common/Modal'

const BLANK = { username: '', full_name: '', email: '', password: '', is_active: true }

/** Add or edit an admin account (people who can manage the portal). */
export default function AdminFormModal({ open, admin, isSelf, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!admin
  const [form, setForm] = useState(BLANK)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(admin ? { ...admin, password: '' } : BLANK)
  }, [open, admin])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!editing && form.password.length < 6) return setError('Password must be at least 6 characters')
    const payload = { username: form.username.trim(), full_name: form.full_name, email: form.email, is_active: form.is_active }
    if (form.password) payload.password = form.password
    setBusy(true)
    try {
      editing ? await updateUser(admin.id, payload) : await createUser(payload)
      toast.success(editing ? 'Admin updated' : 'Admin added')
      onSaved()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${admin.username}` : 'Add admin'} width={560}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="admin-form" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add admin'}</button>
      </>}>
      <form id="admin-form" className="form" onSubmit={submit} autoComplete="off">
        <div className="form__row">
          <label className="field"><span className="field__label">Full name</span>
            <input value={form.full_name} onChange={set('full_name')} placeholder="e.g. Priya Sharma" /></label>
          <label className="field"><span className="field__label">Username *</span>
            <input value={form.username} onChange={set('username')} required minLength={3} pattern="[A-Za-z0-9_.@\-]+"
              title="Letters, numbers and _ . @ - only" placeholder="e.g. priya.s" /></label>
        </div>
        <div className="form__row">
          <label className="field"><span className="field__label">Email</span>
            <input type="email" value={form.email} onChange={set('email')} placeholder="optional" /></label>
          <label className="field"><span className="field__label">{editing ? 'New password' : 'Password *'}</span>
            <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password"
              placeholder={editing ? 'Leave blank to keep current' : 'At least 6 characters'} /></label>
        </div>
        <label className="switch">
          <input type="checkbox" checked={form.is_active} onChange={set('is_active')} disabled={isSelf} />
          <span className="switch__track" /><span>Active (can sign in){isSelf ? ' — this is you' : ''}</span>
        </label>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}
