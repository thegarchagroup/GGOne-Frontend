// Small presentational helpers: loading, empty and error states
import { AlertTriangle, Inbox } from 'lucide-react'

export function Spinner({ label = 'Loading…', full = false }) {
  return (
    <div className={`spinner-wrap${full ? ' spinner-wrap--full' : ''}`}>
      <span className="spinner" aria-hidden="true" />
      <span className="muted">{label}</span>
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="empty">
      <Icon size={34} strokeWidth={1.3} />
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState icon={AlertTriangle} title="Couldn't load this"
      action={onRetry && <button className="btn btn--ghost" onClick={onRetry}>Try again</button>}>
      {message}
    </EmptyState>
  )
}
