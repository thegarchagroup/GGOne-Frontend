import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, RotateCw } from 'lucide-react'
import { getDepartment, getService } from '../api/portalApi'
import { useFetch } from '../hooks/useFetch'
import { ErrorState, Spinner } from '../components/common/Feedback'

/**
 * Shows a service inside the portal (iframe) so the user never leaves the tab.
 * Browser Back / Forward and the portal's own arrows move between portal pages.
 * If a site refuses to be embedded, "Open full page" loads it in this same tab.
 */
export default function ServiceViewerPage() {
  const { deptId, serviceId } = useParams()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([getDepartment(deptId), getService(serviceId)]),
    [deptId, serviceId],
  )
  const [frameKey, setFrameKey] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [slow, setSlow] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    setLoaded(false)
    setSlow(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSlow(true), 8000)
    return () => clearTimeout(timer.current)
  }, [frameKey, serviceId])

  if (loading) return <Spinner full />
  if (error) return <div className="page"><ErrorState message={error} onRetry={reload} /></div>

  const [dept, service] = data

  return (
    <div className="viewer">
      <div className="viewer__bar">
        <Link to={`/departments/${dept.id}`} className="btn btn--ghost btn--sm">
          <ArrowLeft size={16} /> <span className="hide-sm">{dept.name}</span>
        </Link>
        <div className="viewer__title">
          <strong>{service.name}</strong>
          <span className="muted hide-sm">{dept.name}</span>
        </div>
        <div className="viewer__actions">
          <button className="icon-btn" title="Reload" aria-label="Reload" onClick={() => setFrameKey((k) => k + 1)}>
            <RotateCw size={16} />
          </button>
          {/* Same tab on purpose: browser Back returns to the portal */}
          <a href={service.url} className="btn btn--ghost btn--sm" title="Open the app on its own in this tab">
            <ExternalLink size={15} /> <span className="hide-sm">Open full page</span>
          </a>
        </div>
      </div>

      <div className="viewer__stage">
        {!loaded && (
          <div className="viewer__loading">
            <Spinner label={`Opening ${service.name}…`} />
            {slow && (
              <p className="muted viewer__hint">
                Taking a while? Some apps can't be shown inside the portal.{' '}
                <a href={service.url}>Open full page</a> instead.
              </p>
            )}
          </div>
        )}
        <iframe
          key={`${service.id}-${frameKey}`}
          src={service.url}
          title={service.name}
          className="viewer__frame"
          onLoad={() => { setLoaded(true); clearTimeout(timer.current) }}
          allow="camera; microphone; clipboard-read; clipboard-write; geolocation; fullscreen; payment"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  )
}
