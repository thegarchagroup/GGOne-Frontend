import { NavLink, Outlet } from 'react-router-dom'
import { AppWindow, Building2, Users } from 'lucide-react'
import RevealText from '../../components/effects/RevealText'

const TABS = [
  { to: 'services', label: 'Services', icon: AppWindow },
  { to: 'departments', label: 'Departments', icon: Building2 },
  { to: 'admins', label: 'Admins', icon: Users },
]

export default function AdminLayout() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow eyebrow--anim">Administration</p>
          <RevealText as="h1" className="page-title page-title--shimmer" text="Admin console" delay={80} />
          <p className="muted">Manage the departments and the apps inside each one. Everything visible here is open to everyone.</p>
        </div>
      </header>
      <nav className="tabs fade-up" style={{ animationDelay: '200ms' }}>
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
