import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Back / forward buttons that walk the browser history (same as the browser arrows). */
export default function HistoryNav() {
  const navigate = useNavigate()
  const canGoBack = (window.history.state?.idx ?? 0) > 0

  return (
    <div className="history-nav">
      <button className="icon-btn" onClick={() => (canGoBack ? navigate(-1) : navigate('/'))} aria-label="Go back" title="Back">
        <ChevronLeft size={18} />
      </button>
      <button className="icon-btn" onClick={() => navigate(1)} aria-label="Go forward" title="Forward">
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
