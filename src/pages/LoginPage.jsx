import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, BedDouble, CalendarCheck, ConciergeBell, Eye, EyeOff, KeyRound, LogIn, Utensils, Wrench } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../utils/helpers'
import AuroraBackground from '../components/effects/AuroraBackground'
import RevealText from '../components/effects/RevealText'

const FLOATERS = [
  { Icon: ConciergeBell, cls: 'floater--1' },
  { Icon: KeyRound, cls: 'floater--2' },
  { Icon: BedDouble, cls: 'floater--3' },
  { Icon: Utensils, cls: 'floater--4' },
  { Icon: CalendarCheck, cls: 'floater--5' },
  { Icon: Wrench, cls: 'floater--6' },
]

/** Admin sign-in. The portal itself is open; only admins sign in, to manage it. */
export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const from = location.state?.from?.pathname || '/admin'
  if (user) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form.username, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err, 'Sign in failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <aside className="login__art">
        <AuroraBackground dark />
        <div className="login__rings" aria-hidden="true">
          <span /><span /><span />
        </div>
        <div className="login__floaters" aria-hidden="true">
          {FLOATERS.map(({ Icon, cls }, i) => (
            <span key={i} className={`floater ${cls}`}><Icon size={20} strokeWidth={1.4} /></span>
          ))}
        </div>
        <div className="login__art-inner">
          <span className="brand__mark brand__mark--lg brand__mark--glow">TGG</span>
          <h1>
            <RevealText text="Every department," delay={200} step={90} />
            <br />
            <RevealText text="one front door." delay={480} step={90} className="text-gold" />
          </h1>
          <p className="fade-up" style={{ animationDelay: '900ms' }}>
            The Maxwell Reserve · The Serangoon House · The Vagabond Club
          </p>
        </div>
      </aside>
      <section className="login__panel">
        <form className={`login__form${error ? ' shake' : ''}`} key={error} onSubmit={submit}>
          <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to the portal</Link>
          <h2>Admin sign in</h2>
          <p className="muted">Only needed to manage departments and services. Everyone can browse the portal without signing in.</p>
          <label className="field">
            <span className="field__label">Username</span>
            <input autoFocus autoComplete="username" value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <div className="input-group">
              <input type={showPw ? 'text' : 'password'} autoComplete="current-password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="icon-btn icon-btn--ghost" onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && <p className="form__error">{error}</p>}
          <button className="btn btn--primary btn--block btn--glow" disabled={busy}>
            <LogIn size={17} /> {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  )
}