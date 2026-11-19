import { useEffect, useRef, useState } from 'react'
import { KeyRound, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/helpers'
import ChangePasswordModal from './ChangePasswordModal'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div className="user-menu" ref={ref}>
      <button className="user-menu__btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="avatar">{initials(user.full_name || user.username)}</span>
        <span className="user-menu__name">{user.full_name || user.username}</span>
      </button>
      {open && (
        <div className="user-menu__pop">
          <div className="user-menu__who">
            <strong>{user.full_name || user.username}</strong>
            <span className="muted">@{user.username} · Admin</span>
          </div>
          <button onClick={() => { setOpen(false); setPwOpen(true) }}>
            <KeyRound size={16} /> Change password
          </button>
          <button onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      )}
      <ChangePasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  )
}
