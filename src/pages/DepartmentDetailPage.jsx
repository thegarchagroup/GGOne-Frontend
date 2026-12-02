import { Link, useParams } from 'react-router-dom'
import { AppWindow, Plus, ShieldCheck } from 'lucide-react'
import { getDepartment, getDepartmentServices } from '../api/portalApi'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { themeFor } from '../constants/departmentThemes'
import { assetUrl } from '../utils/helpers'
import ServiceCard from '../components/cards/ServiceCard'
import Breadcrumbs from '../components/common/Breadcrumbs'
import { EmptyState, ErrorState, Spinner } from '../components/common/Feedback'
import RevealText from '../components/effects/RevealText'

export default function DepartmentDetailPage() {
  const { deptId } = useParams()
  const { user, isAdmin } = useAuth()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([getDepartment(deptId), getDepartmentServices(deptId)]),
    [deptId, user?.id], // re-load on sign in/out: admins also get admin-only services and links
  )

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><ErrorState message={error} onRetry={reload} /></div>

  const [dept, services] = data
  const theme = themeFor(dept.slug)
  const Icon = theme.icon
  const img = assetUrl(dept.image_url)

  return (
    <div className="page">
      <Breadcrumbs items={[{ label: 'Departments', to: '/' }, { label: dept.name }]} />

      <section className="dept-hero" style={{ '--from': theme.from, '--to': theme.to, '--accent': theme.accent }}>
        {img ? (
          <img src={img} alt="" className="dept-hero__img" />
        ) : (
          <div className="dept-hero__art" aria-hidden="true">
            <Icon className="dept-hero__big-icon" strokeWidth={1} />
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="spark" style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i % 7) * 0.9}s`, '--s': `${4 + (i % 4) * 2}px` }} />
            ))}
          </div>
        )}
        <div className="dept-hero__shade" />
        <div className="dept-hero__content">
          <span className="dept-hero__icon"><Icon size={22} /></span>
          <div>
            <RevealText as="h1" text={dept.name} delay={120} />
            {dept.description && <p className="fade-up" style={{ animationDelay: '320ms' }}>{dept.description}</p>}
          </div>
        </div>
        {isAdmin && (
          <Link to={`/admin/services?department=${dept.id}&new=1`} className="btn btn--light dept-hero__action">
            <Plus size={16} /> Add service
          </Link>
        )}
      </section>

      <h2 className="section-title">
        Services <span className="count">{services.length}</span>
        {isAdmin && (
          <span className="admin-view-note"><ShieldCheck size={14} /> Admin view: admin-only services and links are shown</span>
        )}
      </h2>

      {services.length === 0 ? (
        <EmptyState icon={AppWindow} title="No services here yet">
          {isAdmin ? 'Add the first web app for this department.' : 'Services for this department will appear here.'}
        </EmptyState>
      ) : (
        <div className="svc2-grid">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} departmentId={dept.id} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}