import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, ExternalLink, FileText, History, Search, UtensilsCrossed, Star } from 'lucide-react'
import client from '../../api/client'
import ServiceCard from '../../components/cards/ServiceCard'
import { COLLATERAL, COLLATERAL_ACTIVITY, PROPERTIES } from '../../constants/collateral'

const fileUrl = (p) => `${import.meta.env.BASE_URL}${p}`
const TABS = [
  { key: 'menus', label: 'Menus', Icon: UtensilsCrossed },
  { key: 'review-cards', label: 'Review Cards', Icon: Star },
  { key: 'activity', label: 'Activity Log', Icon: History },
]

/** Menus are read live from Hotel Manager's Hub → "Menus", so they are kept in one place only. */
function useHotelManagerMenus() {
  const [state, setState] = useState({ loading: true, hub: null, menus: [], error: '' })
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const depts = (await client.get('/departments')).data || []
        const hub = depts.find((d) => /hotel\s*manager/i.test(d.name || '') || /hotel-?manager/i.test(d.slug || ''))
        if (!hub) { alive && setState({ loading: false, hub: null, menus: [], error: '' }); return }
        const services = (await client.get(`/departments/${hub.id}/services`)).data || []
        const menus = services.filter((s) => /menu/i.test(s.name || ''))
        alive && setState({ loading: false, hub, menus, error: '' })
      } catch {
        alive && setState({ loading: false, hub: null, menus: [], error: 'Could not load the menus right now.' })
      }
    })()
    return () => { alive = false }
  }, [])
  return state
}

export default function CollateralPage() {
  const { deptId } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'menus'
  const setTab = (key) => setParams({ tab: key }, { replace: true })

  const [property, setProperty] = useState('All')
  const [q, setQ] = useState('')
  const menus = useHotelManagerMenus()

  const query = q.trim().toLowerCase()
  const cards = useMemo(() => COLLATERAL.filter((c) => c.type === 'review-card'
    && (property === 'All' || c.property === property)
    && (!query || [c.title, c.property, c.platform].some((v) => v.toLowerCase().includes(query)))), [property, query])

  return (
    <div className="page collat">
      <Link to={deptId ? `/departments/${deptId}` : '/'} className="back-link"><ArrowLeft size={15} /> Operations</Link>
      <header className="collat__head">
        <p className="eyebrow">Operations</p>
        <h1 className="page-title">On-site collateral</h1>
        <p className="muted">Every printed piece used on property, in one place for quick reference.</p>
      </header>

      <nav className="collat__tabs" role="tablist">
        {TABS.map(({ key, label, Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key}
            className={`collat__tab${tab === key ? ' is-on' : ''}`} onClick={() => setTab(key)}>
            <Icon size={16} /> {label}
            {key === 'review-cards' && <span className="count">{COLLATERAL.filter((c) => c.type === 'review-card').length}</span>}
            {key === 'menus' && !menus.loading && menus.menus.length > 0 && <span className="count">{menus.menus.length}</span>}
          </button>
        ))}
      </nav>

      {tab === 'menus' && (
        <section className="collat__panel">
          {menus.loading && <p className="muted">Loading menus…</p>}
          {menus.error && <p className="muted">{menus.error}</p>}
          {!menus.loading && !menus.error && menus.menus.length > 0 && (
            <>
              <p className="collat__note">
                Shown live from <Link to={`/departments/${menus.hub.id}`}>{menus.hub.name}</Link> → Menus. Update them there and they change here too.
              </p>
              <div className="svc2-grid">
                {menus.menus.map((s, i) => <ServiceCard key={s.id} service={s} departmentId={menus.hub.id} index={i} />)}
              </div>
            </>
          )}
          {!menus.loading && !menus.error && menus.menus.length === 0 && (
            <div className="collat__empty">
              <UtensilsCrossed size={28} strokeWidth={1.5} />
              <p>
                {menus.hub
                  ? <>No service named “Menus” was found in <Link to={`/departments/${menus.hub.id}`}>{menus.hub.name}</Link>.</>
                  : <>The Hotel Manager’s Hub department was not found.</>}
                {' '}Menus appear here automatically once that service exists.
              </p>
            </div>
          )}
        </section>
      )}

      {tab === 'review-cards' && (
        <section className="collat__panel">
          <div className="collat__tools">
            <div className="collat__search">
              <Search size={16} />
              <input placeholder="Search by outlet, hotel or platform" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="collat__chips">
              {['All', ...PROPERTIES].map((p) => (
                <button key={p} type="button" className={`collat__chip${property === p ? ' is-on' : ''}`} onClick={() => setProperty(p)}>{p}</button>
              ))}
            </div>
          </div>

          <div className="collat__grid">
            {cards.map((c, i) => (
              <article key={c.id} className="collat__card" style={{ animationDelay: `${60 + i * 40}ms` }}>
                <a href={fileUrl(c.pdf)} target="_blank" rel="noreferrer" className="collat__thumb" aria-label={`Open ${c.title}`}>
                  <img src={fileUrl(c.thumb)} alt="" loading="lazy" />
                  <span className={`collat__badge${c.platform.startsWith('Marriott') ? ' collat__badge--marriott' : ''}`}>{c.platform}</span>
                </a>
                <div className="collat__body">
                  <h3>{c.title}</h3>
                  <p>{c.property}</p>
                  <p className="collat__meta"><FileText size={13} /> PDF · {c.pages} pages · {c.size}</p>
                </div>
                <div className="collat__actions">
                  <a href={fileUrl(c.pdf)} target="_blank" rel="noreferrer" className="btn btn--primary btn--sm"><ExternalLink size={14} /> View</a>
                  <a href={fileUrl(c.pdf)} download className="btn btn--ghost btn--sm"><Download size={14} /> Download</a>
                </div>
              </article>
            ))}
          </div>
          {cards.length === 0 && <p className="muted">No review cards match.</p>}
        </section>
      )}

      {tab === 'activity' && (
        <section className="collat__panel">
          <p className="collat__note">Structural and data-source changes to this hub.</p>
          <table className="collat__table">
            <thead><tr><th>Date</th><th>Change</th><th>Details</th><th>By</th></tr></thead>
            <tbody>
              {COLLATERAL_ACTIVITY.map((a, i) => (
                <tr key={i}>
                  <td className="nowrap">{new Date(a.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td><span className="collat__tag">{a.action}</span></td>
                  <td>{a.details}</td>
                  <td className="muted">{a.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}