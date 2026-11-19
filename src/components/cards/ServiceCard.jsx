import { Link } from 'react-router-dom'
import { ArrowRight, Globe } from 'lucide-react'
import { assetUrl, hostOf, initials } from '../../utils/helpers'
import { useTilt } from '../../hooks/useTilt'

/**
 * Light "app tile" with a glowing animated border and cursor spotlight.
 * Embedded services open inside the portal; "same_tab" ones navigate this tab.
 */
export default function ServiceCard({ service, departmentId, theme, index = 0 }) {
  const img = assetUrl(service.image_url)
  const tilt = useTilt(5)
  const style = { '--from': theme.from, '--to': theme.to, '--accent': theme.accent }
  const className = `svc-card${service.is_active ? '' : ' is-inactive'}`

  const inner = (
    <>
      <span className="svc-card__spot" aria-hidden="true" />
      <div className="svc-card__media">
        {img ? (
          <img src={img} alt="" loading="lazy" />
        ) : (
          <div className="svc-card__placeholder" aria-hidden="true">
            <span className="svc-card__bubble svc-card__bubble--1" />
            <span className="svc-card__bubble svc-card__bubble--2" />
            <span className="svc-card__mono">{initials(service.name)}</span>
          </div>
        )}
        {!service.is_active && <span className="pill pill--muted svc-card__flag">Hidden</span>}
      </div>
      <div className="svc-card__body">
        <h3 className="svc-card__name">{service.name}</h3>
        {service.description && <p className="svc-card__desc">{service.description}</p>}
        <div className="svc-card__foot">
          <span className="svc-card__host">
            <Globe size={13} /> {hostOf(service.url)}
          </span>
          <span className="svc-card__open">
            Open <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </>
  )

  return (
    <div className="svc-card-wrap" style={{ animationDelay: `${150 + index * 80}ms` }}>
      {service.open_mode === 'same_tab' ? (
        <a href={service.url} className={className} style={style} {...tilt}>{inner}</a>
      ) : (
        <Link to={`/departments/${departmentId}/services/${service.id}`} className={className} style={style} {...tilt}>
          {inner}
        </Link>
      )}
    </div>
  )
}
