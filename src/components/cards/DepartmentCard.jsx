import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { themeFor } from '../../constants/departmentThemes'
import { assetUrl } from '../../utils/helpers'
import { useTilt } from '../../hooks/useTilt'
import CountUp from '../effects/CountUp'

/** Tall, full-bleed card that tilts in 3D toward the cursor with a moving light glare. */
export default function DepartmentCard({ department, index = 0 }) {
  const theme = themeFor(department.slug)
  const Icon = theme.icon
  const img = assetUrl(department.image_url)
  const count = department.service_count
  const tilt = useTilt(9)

  return (
    <div className="dept-card-wrap" style={{ animationDelay: `${index * 70}ms` }}>
      <Link
        to={`/departments/${department.id}`}
        className={`dept-card${department.is_active ? '' : ' is-inactive'}`}
        style={{ '--from': theme.from, '--to': theme.to, '--accent': theme.accent, '--i': index }}
        {...tilt}
      >
        <span className="dept-card__border" aria-hidden="true" />
        <div className="dept-card__layer dept-card__bg">
          {img ? (
            <img className="dept-card__img" src={img} alt="" loading="lazy" />
          ) : (
            <div className="dept-card__art" aria-hidden="true">
              <span className="dept-card__orb" />
              <span className="dept-card__ring" />
              <Icon className="dept-card__art-icon" strokeWidth={1.1} />
            </div>
          )}
          <div className="dept-card__shade" />
        </div>
        <span className="dept-card__glare" aria-hidden="true" />
        <span className="dept-card__shine" aria-hidden="true" />

        <div className="dept-card__top dept-card__pop">
          <span className="dept-card__badge">
            <Icon size={16} />
          </span>
          {!department.is_active && <span className="pill pill--muted">Hidden</span>}
        </div>

        <div className="dept-card__body dept-card__pop">
          <h3 className="dept-card__name">{department.name}</h3>
          {department.description && <p className="dept-card__desc">{department.description}</p>}
          <div className="dept-card__foot">
            <span>
              <CountUp value={count} delay={300 + index * 70} /> {count === 1 ? 'service' : 'services'}
            </span>
            <span className="dept-card__go">
              <ArrowUpRight size={18} />
            </span>
          </div>
        </div>
      </Link>
    </div>
  )
}
