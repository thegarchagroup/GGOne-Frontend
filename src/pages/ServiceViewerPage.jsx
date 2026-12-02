import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Lock, RotateCw } from 'lucide-react'
import { getDepartment, getService } from '../api/portalApi'
import { useFetch } from '../hooks/useFetch'
import { useAuth } from '../context/AuthContext'
import { ErrorState, Spinner } from '../components/common/Feedback'

/**
 * Shows a service inside the portal (iframe) so the user never leaves the tab.
 * Browser Back / Forward and the portal's own arrows move between portal pages.
 * If a site refuses to be embedded, "Open full page" loads it in this same tab.
 */
export default function ServiceViewerPage() {
  const { deptId, serviceId } = useParams()
  const [params] = useSearchParams()
  const linkParam = params.get('link')
  const { user } = useAuth()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([getDepartment(deptId), getService(serviceId)]),
    [deptId, serviceId, user?.id],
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
  }, [frameKey, serviceId, linkParam])

  if (loading) return <Spinner full />
  if (error) return <div className="page"><ErrorState message={error} onRetry={reload} /></div>

  const [dept, service] = data
  // Which button was clicked (?link=ID); falls back to the first link the viewer may see
  const link = service.links.find((l) => String(l.id) === linkParam) || service.links[0]
  if (!link) return <div className="page"><ErrorState message="This service has no links yet." /></div>
  const linkName = link.kind === 'backend' ? link.label || 'Back end access' : [link.code, link.label].filter(Boolean).join(' · ')

  return (
    <div className="viewer">
      <div className="viewer__bar">
        <Link to={`/departments/${dept.id}`} className="btn btn--ghost btn--sm">
          <ArrowLeft size={16} /> <span className="hide-sm">{dept.name}</span>
        </Link>
        <div className="viewer__title">
          <strong>{service.name}</strong>
          {linkName && <span className="viewer__sub">{linkName}</span>}
        </div>
        {service.links.length > 1 && (
          <nav className="viewer__switch hide-sm" aria-label="Switch link">
            {service.links.map((l) => (
              <Link key={l.id} replace to={`?link=${l.id}`}
                className={`viewer__chip${l.id === link.id ? ' is-on' : ''}`}
                title={[l.code, l.label].filter(Boolean).join(' · ') || 'Back end access'}>
                {l.kind === 'backend' ? <><Lock size={12} /> {l.label || 'Back end'}</> : l.code || l.label || 'Open'}
              </Link>
            ))}
          </nav>
        )}
        <div className="viewer__actions">
          <button className="icon-btn" title="Reload" aria-label="Reload" onClick={() => setFrameKey((k) => k + 1)}>
            <RotateCw size={16} />
          </button>
          {/* Same tab on purpose: browser Back returns to the portal */}
          <a href={link.url} className="btn btn--ghost btn--sm" title="Open the app on its own in this tab">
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
                <a href={link.url}>Open full page</a> instead.
              </p>
            )}
          </div>
        )}
        <iframe
          key={`${service.id}-${link.id}-${frameKey}`}
          src={link.url}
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