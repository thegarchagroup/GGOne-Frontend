import { useState } from 'react'
import { History } from 'lucide-react'
import { listActivity } from '../../api/adminApi'
import { useFetch } from '../../hooks/useFetch'
import { timeAgo, toDate } from '../../utils/helpers'
import { EmptyState, ErrorState, Spinner } from '../../components/common/Feedback'

const FILTERS = [
  { value: '', label: 'Everything' },
  { value: 'service', label: 'Services' },
  { value: 'department', label: 'Departments' },
  { value: 'login', label: 'Logins' },
  { value: 'admin', label: 'Admins' },
]

/** Admin → Activity Log: every structural change made to the portal, newest first. */
export default function ActivityLogPage() {
  const [type, setType] = useState('')
  const { data, loading, error, reload } = useFetch(() => listActivity(type ? { entity_type: type } : {}), [type])

  return (
    <section>
      <div className="toolbar">
        <div className="segmented">
          {FILTERS.map((f) => (
            <label key={f.value} className={type === f.value ? 'is-on' : ''}>
              <input type="radio" name="activity-type" checked={type === f.value} onChange={() => setType(f.value)} />
              {f.label}
            </label>
          ))}
        </div>
        <span className="toolbar__spacer" />
        <button className="btn btn--ghost btn--sm" onClick={reload}>Refresh</button>
      </div>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={History} title="Nothing logged yet">Changes to services, departments, logins and admins will show up here.</EmptyState>
      )}

      {data && data.length > 0 && (
        <div className="table-wrap">
          <table className="table activity-table">
            <thead>
              <tr><th>When</th><th>Who</th><th>Action</th><th>What</th><th>Details</th></tr>
            </thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.id}>
                  <td className="nowrap" title={toDate(e.created_at)?.toLocaleString()}>{timeAgo(e.created_at)}</td>
                  <td className="nowrap"><strong>{e.actor}</strong></td>
                  <td><span className={`act act--${e.action.split(' ')[0]}`}>{e.action}</span></td>
                  <td><span className="tag">{e.entity_type}</span> {e.entity_name}</td>
                  <td className="muted">{e.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}