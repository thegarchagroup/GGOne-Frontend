import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '../components/common/Feedback'

export default function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState icon={Compass} title="Page not found"
        action={<Link to="/" className="btn btn--primary">Back to departments</Link>}>
        The page you're looking for doesn't exist or was moved.
      </EmptyState>
    </div>
  )
}
