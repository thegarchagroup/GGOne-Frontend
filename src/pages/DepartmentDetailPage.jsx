import { Link, useParams } from 'react-router-dom'
import { AppWindow, ArrowRight, CalendarDays, Lock, Network, Plus, Printer } from 'lucide-react'
import { getDepartment, getDepartmentServices } from '../api/portalApi'
import { getOrgChart } from '../api/orgChartApi'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { themeFor } from '../constants/departmentThemes'
import { assetUrl } from '../utils/helpers'
import ServiceCard from '../components/cards/ServiceCard'
import Breadcrumbs from '../components/common/Breadcrumbs'
import { EmptyState, ErrorState, Spinner } from '../components/common/Feedback'
import RevealText from '../components/effects/RevealText'
import HrHubPage from './hr/HrHubPage'

import { COLLATERAL } from '../constants/collateral'

// Departments that show the Reservations roster tile
const ROSTER_DEPARTMENTS = ['hr', 'reservations']

export default function DepartmentDetailPage() {
  const { deptId } = useParams()
  const { isAdmin } = useAuth()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([getDepartment(deptId), getDepartmentServices(deptId)]),
    [deptId],
  )

  // The shared org chart, if this department is one of the places it's shown
  const { data: orgChart } = useFetch(() => getOrgChart().catch(() => null), [])

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><ErrorState message={error} onRetry={reload} /></div>

  const [dept, services] = data
  // HR has its own landing page (HR Hub)
  if (dept.slug === 'hr') return <HrHubPage dept={dept} services={services} />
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
            <Icon className="dept-hero__big-icon" strokeWidth={1} preserveAspectRatio="none" />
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

      {orgChart?.department_ids.includes(dept.id) && (
        <Link to={`/departments/${dept.id}/org-chart`} className="org-tile">
          <span className="org-tile__icon"><Network size={26} /></span>
          <span className="org-tile__text">
            <strong>{orgChart.title}</strong>
            <span>{orgChart.data.properties.map((p) => p.name).join(' · ')} · updated {orgChart.data.updated_label}</span>
          </span>
          <span className="org-tile__go">View chart <ArrowRight size={15} /></span>
        </Link>
      )}

      {ROSTER_DEPARTMENTS.includes(dept.slug) && (
        <Link to={`/departments/${dept.id}/roster`} className="org-tile org-tile--roster">
          <span className="org-tile__icon"><CalendarDays size={26} /></span>
          <span className="org-tile__text">
            <strong>Reservations Roster</strong>
            <span>Who works when, live from the Dropbox roster file · PIN required</span>
          </span>
          <span className="org-tile__go"><Lock size={14} /> Open roster</span>
        </Link>
      )}

      {(dept.slug === 'operations' || /^operations?$/i.test(dept.name || '')) && (
        <Link to={`/departments/${dept.id}/collateral`} className="org-tile org-tile--collateral">
          <span className="org-tile__icon"><Printer size={26} /></span>
          <span className="org-tile__text">
            <strong>On-site Collateral</strong>
            <span>Menus · Review cards ({COLLATERAL.length}) · every printed piece on property</span>
          </span>
          <span className="org-tile__go">Open <ArrowRight size={15} /></span>
        </Link>
      )}

      <h2 className="section-title">
        Services <span className="count">{services.length}</span>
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