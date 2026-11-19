import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutGrid, Lock, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import HistoryNav from '../components/layout/HistoryNav'
import UserMenu from '../components/layout/UserMenu'
import AuroraBackground from '../components/effects/AuroraBackground'

export default function AppLayout() {
  const { user, isAdmin } = useAuth()
  const { pathname } = useLocation()
  const isViewer = /\/services\/\d+/.test(pathname) // the embedded-app page uses the full height

  return (
    <div className={`app${isViewer ? ' app--viewer' : ''}`}>
      <header className="topbar">
        <div className="topbar__left">
          <HistoryNav />
          <Link to="/" className="brand">
            <span className="brand__mark">TGG</span>
            <span className="brand__text">
              <strong>The Garcha Group</strong>
              <small>Department Portal</small>
            </span>
          </Link>
        </div>
        <nav className="topbar__nav">
          <NavLink to="/" end className={({ isActive }) => (isActive || pathname.startsWith('/departments') ? 'active' : '')}>
            <LayoutGrid size={16} /> <span>Departments</span>
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin">
              <ShieldCheck size={16} /> <span>Admin</span>
            </NavLink>
          )}
        </nav>
        {user ? (
          <UserMenu />
        ) : (
          // The portal is open to everyone; only admins sign in, to manage it
          <Link to="/login" className="admin-link" title="Admin sign in">
            <Lock size={14} /> <span>Admin</span>
          </Link>
        )}
      </header>
      {!isViewer && <AuroraBackground />}
      <main className="main">
        {/* keyed on the path so every navigation plays the enter animation */}
        <div key={pathname.startsWith('/admin') ? '/admin' : pathname} className="route-fade">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
