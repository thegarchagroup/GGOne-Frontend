import { Link } from 'react-router-dom'
import { AppWindow, ArrowRight, Lock, ShieldCheck } from 'lucide-react'
import { assetUrl, initials } from '../../utils/helpers'

/**
 * Service card: header (logo, name, description), a navy tile per hotel link,
 * then "back end" rows underneath. Admin-only links/services only reach admins (the API filters them).
 */
export default function ServiceCard({ service, departmentId, index = 0 }) {
  const img = assetUrl(service.image_url)
  const tiles = service.links.filter((l) => l.kind === 'property')
  const rows = service.links.filter((l) => l.kind === 'backend')

  // Embedded apps open in the portal viewer; "same_tab" ones navigate this tab
  const LinkTo = ({ link, className, children }) =>
    service.open_mode === 'same_tab' ? (
      <a href={link.url} className={className}>{children}</a>
    ) : (
      <Link to={`/departments/${departmentId}/services/${service.id}?link=${link.id}`} className={className}>
        {children}
      </Link>
    )

  return (
    <article
      className={`svc2${service.admin_only ? ' svc2--admin' : ''}${service.is_active ? '' : ' is-inactive'}`}
      style={{ animationDelay: `${120 + index * 80}ms` }}
    >
      <header className="svc2__head">
        <span className="svc2__logo">
          {img ? <img src={img} alt="" /> : <span>{initials(service.name).slice(0, 1)}</span>}
        </span>
        <div className="svc2__title">
          <h3>{service.name}</h3>
          {service.description && <p>{service.description}</p>}
        </div>
        {service.admin_only && (
          <span className="svc2__badge" title="Only admins can see this service">
            <ShieldCheck size={13} /> Admin only
          </span>
        )}
      </header>

      {tiles.length > 0 && (
        <div className="svc2__tiles" style={{ '--cols': Math.min(tiles.length, 3) }}>
          {tiles.map((t, i) => (
            <LinkTo key={t.id} link={t} className={`svc2__tile${t.admin_only ? ' is-admin' : ''}`}>
              <span className="svc2__tile-shine" aria-hidden="true" />
              <span className="svc2__code" style={{ animationDelay: `${300 + index * 80 + i * 70}ms` }}>
                {t.code || <AppWindow size={26} strokeWidth={1.6} />}
              </span>
              <span className="svc2__label">{t.label || (tiles.length === 1 ? 'Open the app' : '')}</span>
              {t.admin_only && <span className="svc2__tile-lock" title="Admin only"><Lock size={12} /></span>}
              <span className="svc2__open">Open <ArrowRight size={14} /></span>
            </LinkTo>
          ))}
        </div>
      )}

      {rows.map((r) => (
        <LinkTo key={r.id} link={r} className="svc2__row">
          <Lock size={17} className="svc2__row-icon" />
          <span className="svc2__row-label">{r.label || 'Back end access'}</span>
          {r.admin_only && <span className="svc2__row-tag">Admin</span>}
          <span className="svc2__open svc2__open--ghost">Open <ArrowRight size={14} /></span>
        </LinkTo>
      ))}
    </article>
  )
}