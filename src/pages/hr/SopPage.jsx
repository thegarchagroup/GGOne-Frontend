import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { SAMPLE, SOPS } from '../../constants/hrHubSample'
import '../../styles/hrHub.css'

/** HR Hub → SOP: standard operating procedures, searchable by department (sample data for now). */
export default function SopPage() {
  const { deptId } = useParams()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('All')
  const departments = useMemo(() => ['All', ...new Set(SOPS.map((s) => s.department))], [])
  const query = q.trim().toLowerCase()
  const list = SOPS.filter((s) => (dept === 'All' || s.department === dept)
    && (!query || [s.code, s.title, s.department].some((v) => v.toLowerCase().includes(query))))

  return (
    <div className="hrhub">
      <header className="hrhub__bar">
        <div className="hrhub__wrap">
          <p className="hrhub__kicker"><Link to={`/departments/${deptId}`}>HR Hub</Link></p>
          <h1 className="hrhub__brand">SOP</h1>
        </div>
      </header>
      <main className="hrhub__wrap hrhub__page">
        <p className="hrhub__eyebrow">
          Standard operating procedures{SAMPLE && <span className="hrhub__sample">Sample data</span>}
        </p>
        <div className="hrhub__search">
          <Search size={16} />
          <input placeholder="Search by title, code or department" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="hrhub__filters" role="radiogroup" aria-label="Department">
          {departments.map((d) => (
            <button key={d} type="button" role="radio" aria-checked={dept === d}
              className={`hrhub__filter${dept === d ? ' is-on' : ''}`} onClick={() => setDept(d)}>{d}</button>
          ))}
        </div>
        <table className="hrhub__table">
          <thead><tr><th>Code</th><th>Title</th><th>Department</th><th>Updated</th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.code}>
                <td className="hrhub__pos">{s.code}</td>
                <td>{s.title}</td>
                <td className="hrhub__muted">{s.department}</td>
                <td className="hrhub__muted">{new Date(s.updated).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={4} className="hrhub__muted">No SOPs match.</td></tr>}
          </tbody>
        </table>
      </main>
    </div>
  )
}