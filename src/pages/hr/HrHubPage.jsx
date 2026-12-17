import { Link } from 'react-router-dom'
import { LEADERBOARD, SAMPLE } from '../../constants/hrHubSample'
import ServiceCard from '../../components/cards/ServiceCard'
import '../../styles/hrHub.css'

const ORD = { 1: 'st', 2: 'nd', 3: 'rd' }
const money = (n) => `$${Number(n).toLocaleString()}`

/**
 * HR Hub: the landing page of the HR department.
 * Roster and Org Charts link to the live pages; SOP and the Leaderboard use sample data for now.
 */
export default function HrHubPage({ dept, services = [] }) {
  const base = `/departments/${dept.id}`
  const top = [2, 1, 3].map((r) => LEADERBOARD.entries.find((e) => e.rank === r)).filter(Boolean)
  const rest = LEADERBOARD.entries.filter((e) => e.rank > 3)

  const tiles = [
    { no: '01', title: 'Roster', text: "This week's shifts for every department and property.", cta: 'View roster', to: `${base}/roster` },
    { no: '02', title: 'Org Charts', text: 'Who reports to whom, by hotel and department.', cta: 'View org charts', to: `${base}/org-chart` },
    { no: '03', title: 'SOP', text: 'Standard operating procedures, searchable by department.', cta: 'Browse SOPs', to: `${base}/sops` },
  ]

  return (
    <div className="hrhub">
      <header className="hrhub__bar">
        <div className="hrhub__wrap">
          <p className="hrhub__kicker">The Garcha Group</p>
          <h1 className="hrhub__brand">HR Hub</h1>
        </div>
      </header>

      <main className="hrhub__wrap">
        {/* intro + three entry points */}
        <section className="hrhub__intro">
          <p className="hrhub__eyebrow">People &amp; Culture</p>
          <h2 className="hrhub__headline">Everything you need, in one place</h2>
          <p className="hrhub__lead">Rosters, reporting lines and standard operating procedures for every team across the group.</p>
        </section>

        <div className="hrhub__tiles">
          {tiles.map((t) => (
            <article key={t.no} className="hrhub__tile">
              <span className="hrhub__no">{t.no}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
              <Link to={t.to} className="hrhub__btn">{t.cta}</Link>
            </article>
          ))}
        </div>

        {/* leaderboard */}
        <section className="hrhub__board">
          <p className="hrhub__eyebrow">
            Guest review recognition · {LEADERBOARD.month}
            {SAMPLE && <span className="hrhub__sample">Sample data</span>}
          </p>
          <h2 className="hrhub__title">Leaderboard</h2>
          <span className="hrhub__rule" aria-hidden="true" />

          <div className="hrhub__podium">
            {top.map((e) => (
              <article key={e.rank} className={`hrhub__place hrhub__place--${e.rank}`}>
                <div className="hrhub__rank">{e.rank}<sup>{ORD[e.rank]}</sup></div>
                <div className="hrhub__photo">
                  {e.photo ? <img src={e.photo} alt={e.name} /> : <span>Staff photo</span>}
                </div>
                <div className="hrhub__name">{e.name}</div>
                <div className="hrhub__hotel">{e.hotel}</div>
                <div className="hrhub__amount">{money(e.amount)}</div>
                <div className="hrhub__stats">TA <b>{e.ta}</b><span>MVR <b>{e.mvr}</b></span></div>
              </article>
            ))}
          </div>

          {rest.length > 0 && (
            <table className="hrhub__table">
              <thead>
                <tr><th>#</th><th>Name</th><th className="num">Reviews</th><th>Hotel</th></tr>
              </thead>
              <tbody>
                {rest.map((e) => (
                  <tr key={e.rank}>
                    <td className="hrhub__pos">{e.rank}</td>
                    <td>{e.name}</td>
                    <td className="num">{e.reviews}</td>
                    <td className="hrhub__muted">{e.hotel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="hrhub__note">TA = TripAdvisor review mentions · MVR = [definition to confirm] · Updated monthly</p>
        </section>

        {/* any apps an admin has added under HR */}
        {services.length > 0 && (
          <section className="hrhub__services">
            <h2 className="hrhub__title hrhub__title--sm">HR services</h2>
            <span className="hrhub__rule" aria-hidden="true" />
            <div className="svc2-grid">
              {services.map((s, i) => <ServiceCard key={s.id} service={s} departmentId={dept.id} index={i} />)}
            </div>
          </section>
        )}
      </main>

      <footer className="hrhub__foot">
        <div className="hrhub__wrap hrhub__foot-row">
          <span>The Garcha Group · Human Resources</span>
          <Link to="/admin/activity" className="hrhub__link">Activity Log</Link>
        </div>
      </footer>
    </div>
  )
}