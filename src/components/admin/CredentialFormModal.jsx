import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { createCredential, updateCredential } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../utils/helpers'
import Modal from '../common/Modal'

const BLANK = { app_name: '', role: '', username: '', password: '', login_url: '', notes: '' }

/** Add or edit a saved login. When editing, the password stays unchanged unless a new one is typed. */
export default function CredentialFormModal({ open, credential, defaultApp, appNames, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!credential?.id
  const [form, setForm] = useState(BLANK)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setShowPw(false)
    setForm(editing ? { ...credential, password: '' } : { ...BLANK, app_name: defaultApp || '', login_url: credential?.login_url || '' })
  }, [open, credential, defaultApp, editing])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.login_url && !/^https?:\/\/\S+$/i.test(form.login_url.trim())) return setError('Login page must start with http:// or https://')
    const payload = {
      app_name: form.app_name, role: form.role, username: form.username,
      login_url: form.login_url.trim(), notes: form.notes,
    }
    if (!editing || form.password) payload.password = form.password
    setBusy(true)
    try {
      editing ? await updateCredential(credential.id, payload) : await createCredential(payload)
      toast.success(editing ? 'Login updated' : 'Login saved')
      onSaved()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit login' : 'Add login'} width={580}
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn--primary" form="cred-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="cred-form" className="form" onSubmit={submit} autoComplete="off">
        <div className="form__row">
          <label className="field"><span className="field__label">App *</span>
            <input list="cred-apps" value={form.app_name} onChange={set('app_name')} required maxLength={150} placeholder="e.g. RPM" />
            <datalist id="cred-apps">{appNames.map((a) => <option key={a} value={a} />)}</datalist>
          </label>
          <label className="field"><span className="field__label">Role / account name</span>
            <input value={form.role} onChange={set('role')} maxLength={150} placeholder="e.g. Admin, F&B, Maxwell" /></label>
        </div>
        <div className="form__row">
          <label className="field"><span className="field__label">Username / email *</span>
            <input value={form.username} onChange={set('username')} required maxLength={255} autoComplete="off" /></label>
          <label className="field"><span className="field__label">{editing ? 'New password' : 'Password *'}</span>
            <div className="input-group">
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')}
                required={!editing} autoComplete="new-password" placeholder={editing ? 'Leave blank to keep current' : ''} />
              <button type="button" className="icon-btn icon-btn--ghost" onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
        </div>
        <label className="field"><span className="field__label">Login page (optional)</span>
          <input type="url" value={form.login_url} onChange={set('login_url')} placeholder="https://ai.thegarchagroup.com/…" /></label>
        <label className="field"><span className="field__label">Notes (optional)</span>
          <textarea rows={2} value={form.notes} onChange={set('notes')} placeholder="Who uses it, anything to remember" /></label>
        {error && <p className="form__error">{error}</p>}
      </form>
    </Modal>
  )
}