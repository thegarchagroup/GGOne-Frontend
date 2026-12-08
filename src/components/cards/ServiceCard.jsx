import { Link } from 'react-router-dom'
import { ArrowRight, Globe, Lock, Sparkles } from 'lucide-react'
import { colorVars } from '../../constants/serviceColors'
import { assetUrl, hostOf, initials } from '../../utils/helpers'

/**
 * Service card:
 *   header   logo + name + description
 *   panel    the PUBLIC link: optional hotel line, big title, a line under it, button
 *   row      the BACK END link: "Admin back end access · Open"
 *   footer   the public link's address
 * `preview` renders it without links (used in the admin form).
 */
export default function ServiceCard({ service, departmentId, index = 0, preview = false }) {
  const img = assetUrl(service.image_url)
  const pub = service.links.find((l) => l.kind === 'property')
  const backend = service.links.find((l) => l.kind === 'backend')
  const eyebrow = pub ? [pub.code, pub.label].filter(Boolean).join(' · ') : ''

  // Embedded apps open in the portal viewer; "same_tab" ones navigate this tab
  const LinkTo = ({ link, className, children }) => {
    if (preview || !link) return <div className={className}>{children}</div>
    return service.open_mode === 'same_tab' ? (
      <a href={link.url} className={className}>{children}</a>
    ) : (
      <Link to={`/departments/${departmentId}/services/${service.id}?link=${link.id}`} className={className}>{children}</Link>
    )
  }

  return (
    <article
      className={`svc3${service.is_active ? '' : ' is-inactive'}${preview ? ' svc3--preview' : ''}`}
      style={{ ...colorVars(service.accent), animationDelay: `${120 + index * 80}ms` }}
    >
      <header className="svc3__head">
        <span className="svc3__logo">
          {img ? <img src={img} alt="" /> : <span>{initials(service.name || '?')}</span>}
        </span>
        <div className="svc3__title">
          <h3 title={service.name}>{service.name || 'Service name'}</h3>
          <p title={service.description}>{service.description || '\u00a0'}</p>
        </div>
      </header>

      {!pub && (
        // back-end-only service: same size as the others, points to the row below
        <div className="svc3__panel svc3__panel--none">
          <Lock size={26} strokeWidth={1.6} />
          <span className="svc3__none-title">Back end only</span>
          <span className="svc3__none-sub">No public page. Use the back-end access below.</span>
        </div>
      )}

      {pub && (
        <LinkTo link={pub} className="svc3__panel">
          <span className="svc3__shine" aria-hidden="true" />
          <span className="svc3__glow" aria-hidden="true" />
          {eyebrow && <span className="svc3__eyebrow">{eyebrow}</span>}
          <span className="svc3__ptitle">{service.public_title || 'Open the app'}</span>
          {service.public_subtitle && (
            <span className="svc3__psub"><Sparkles size={13} /> {service.public_subtitle}</span>
          )}
          <span className="svc3__btn">{service.public_button || 'Open'} <ArrowRight size={14} /></span>
        </LinkTo>
      )}

      {backend ? (
        <LinkTo link={backend} className="svc3__row">
          <Lock size={16} className="svc3__row-icon" />
          <span className="svc3__row-label">{backend.label || 'Back end access'}</span>
          <span className="svc3__row-btn">Open <ArrowRight size={13} /></span>
        </LinkTo>
      ) : (
        // keeps every card the same height when a service has no back-end link yet
        <div className="svc3__row svc3__row--empty" aria-hidden="true" />
      )}

      {(pub || backend) && (
        <footer className="svc3__foot">
          <Globe size={12} /> {hostOf((pub || backend).url) || 'link address'}
        </footer>
      )}
    </article>
  )
}