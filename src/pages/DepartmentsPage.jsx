import { Link } from 'react-router-dom'
import { Building2, Settings2 } from 'lucide-react'
import { getDepartments } from '../api/portalApi'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import DepartmentCard from '../components/cards/DepartmentCard'
import { EmptyState, ErrorState, Spinner } from '../components/common/Feedback'
import RevealText from '../components/effects/RevealText'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function DepartmentsPage() {
  const { user, isAdmin } = useAuth()
  const { data, loading, error, reload } = useFetch(getDepartments, [user?.id])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow eyebrow--anim">{greeting()} · The Garcha Group</p>
          <RevealText as="h1" className="page-title page-title--shimmer" text="Departments" delay={80} />
          <p className="muted fade-up" style={{ animationDelay: '260ms' }}>
            Choose a department to see its tools and apps.
          </p>
        </div>
        {isAdmin && (
          <Link to="/admin/departments" className="btn btn--ghost fade-up" style={{ animationDelay: '320ms' }}>
            <Settings2 size={16} /> Manage
          </Link>
        )}
      </header>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={Building2} title="No departments yet">
          No departments have been set up yet.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <div className="dept-grid">
          {data.map((d, i) => <DepartmentCard key={d.id} department={d} index={i} />)}
        </div>
      )}
    </div>
  )
}