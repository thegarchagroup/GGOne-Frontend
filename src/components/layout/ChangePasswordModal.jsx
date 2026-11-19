import { useState } from 'react'
import { changePassword } from '../../api/authApi'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../utils/helpers'
import Modal from '../common/Modal'

const EMPTY = { current: '', next: '', confirm: '' }

export default function ChangePasswordModal({ open, onClose }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const close = () => { setForm(EMPTY); setError(''); onClose() }

  const submit = async (e) => {
    e.preventDefault()
    if (form.next.length < 6) return setError('New password must be at least 6 characters')
    if (form.next !== form.confirm) return setError('New passwords do not match')
    setBusy(true)
    try {
      await changePassword(form.current, form.next)
      toast.success('Password changed')
      close()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <Modal open={open} title="Change password" onClose={close} width={420}
      footer={<>
        <button className="btn btn--ghost" onClick={close}>Cancel</button>
        <button className="btn btn--primary" form="pw-form" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
      </>}>
      <form id="pw-form" className="form" onSubmit={submit}>
        <label className="field"><span className="field__label">Current password</span>
          <input type="password" value={form.current} onChange={set('current')} autoComplete="current-password" required /></label>
        <label className="field"><span className="field__label">New password</span>
          <input type="password" value={form.next} onChange={set('next')} autoComplete="new-password" required /></label>
        <label className="field"><span className="field__label">Confirm new password</span>
          <input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required /></label>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}
