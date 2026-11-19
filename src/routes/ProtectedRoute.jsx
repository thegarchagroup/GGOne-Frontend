import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/common/Feedback'

/** Requires a logged-in user. Pass adminOnly to also require the admin role. */
export default function ProtectedRoute({ adminOnly = false }) {
  const { user, ready, isAdmin } = useAuth()
  const location = useLocation()

  if (!ready) return <Spinner full />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
