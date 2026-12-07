import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import {
  Download, History, Info, Network, Pencil, Plus, Printer, Save, Search, Settings2, Upload, X,
} from 'lucide-react'
import { getOrgChart, listOrgChartRevisions, restoreOrgChartRevision, saveOrgChart } from '../api/orgChartApi'
import { listAllDepartments } from '../api/adminApi'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useFetch } from '../hooks/useFetch'
import { errorMessage, toDate } from '../utils/helpers'
import {
  blankBox, blankLeader, blankPerson, blankSection, editIn, getIn, matches, moveItem, withIds,
} from '../utils/orgChart'
import Breadcrumbs from '../components/common/Breadcrumbs'
import Modal from '../components/common/Modal'
import { EmptyState, ErrorState, Spinner } from '../components/common/Feedback'
import { OrgSection, PersonCard } from '../components/orgchart/OrgSection'
import { BoxModal, LeaderModal, PersonModal, SectionModal, SettingsModal } from '../components/orgchart/OrgEditModals'

/**
 * The group org chart. Stored once and linked under several departments (HR, Operations…),
 * so whichever department it's opened from, it's the same chart and the same edits.
 * Everyone can view; admins get "Edit chart".
 */
export default function OrgChartPage() {
  const { deptId } = useParams()
  const [params, setParams] = useSearchParams()
  const { isAdmin } = useAuth()
  const toast = useToast()
  const { data: saved, loading, error, reload } = useFetch(getOrgChart)

  const [draft, setDraft] = useState(null)        // {title, data, department_ids} while editing
  const [modal, setModal] = useState(null)        // {kind, path, value, isNew}
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [depts, setDepts] = useState([])
  const fileRef = useRef(null)

  const editing = draft !== null
  const chart = editing ? draft : saved && { title: saved.title, data: withIds(saved.data), department_ids: saved.department_ids }
  const dirty = editing && JSON.stringify(draft) !== JSON.stringify(saved && { title: saved.title, data: withIds(saved.data), department_ids: saved.department_ids })

  // which hotel tab
  const props = chart?.data.properties || []
  const code = params.get('hotel')
  const pIndex = Math.max(0, props.findIndex((p) => p.code === code))
  const prop = props[pIndex]
  const setHotel = (c) => { const n = new URLSearchParams(params); n.set('hotel', c); setParams(n, { replace: true }) }

  useEffect(() => { if (isAdmin) listAllDepartments().then(setDepts).catch(() => {}) }, [isAdmin])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const fromDept = saved?.departments?.find((d) => String(d.id) === String(deptId))
  const query = q.trim().toLowerCase()
  const hitCount = useMemo(() => (query && prop ? countHits(chart.data, pIndex, query) : 0), [query, chart, pIndex, prop])

  /* ---------------- editing ---------------- */
  const setData = (fn) => setDraft((d) => ({ ...d, data: fn(d.data) }))
  const startEdit = () => setDraft({ title: saved.title, data: withIds(saved.data), department_ids: saved.department_ids })
  const cancelEdit = () => { if (!dirty || window.confirm('Discard your unsaved changes?')) setDraft(null) }

  const openNew = (listPath, item, kind) => {
    const list = getIn(draft.data, listPath)
    setData((d) => editIn(d, [...listPath, list.length], (parent, key) => { parent[key] = item }))
    setModal({ kind, path: [...listPath, list.length], value: item, isNew: true })
  }

  const act = (type, path, extra) => {
    const value = getIn(draft.data, path)
    switch (type) {
      case 'editSection': return setModal({ kind: 'section', path, value })
      case 'editPerson': return setModal({ kind: 'person', path, value })
      case 'editBox': return setModal({ kind: 'box', path, value })
      case 'addPerson': return openNew([...path, 'people'], blankPerson(), 'person')
      case 'addBox': return openNew([...path, 'boxes'], blankBox(), 'box')
      case 'addSub': return openNew([...path, 'subsections'], blankSection('NEW TEAM'), 'section')
      case 'move': case 'moveSection':
        return setData((d) => editIn(d, path, (parent, key) => moveItem(parent, key, extra)))
      case 'delete': case 'deleteSection': {
        const what = type === 'deleteSection' ? `the ${value.name} section and everyone in it` : extra || 'this'
        if (!window.confirm(`Remove ${what}?`)) return
        return setData((d) => editIn(d, path, (parent, key) => parent.splice(key, 1)))
      }
      default:
    }
  }

  const applyModal = (value) => {
    setData((d) => editIn(d, modal.path, (parent, key) => { parent[key] = value }))
    setModal(null)
  }
  const closeModal = () => {
    if (modal?.isNew) setData((d) => editIn(d, modal.path, (parent, key) => parent.splice(key, 1)))   // cancelled a new item
    setModal(null)
  }

  const save = async () => {
    setBusy(true)
    try {
      await saveOrgChart(draft)
      toast.success('Org chart saved: updated everywhere it is shown')
      setDraft(null)
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save'))
    } finally {
      setBusy(false)
    }
  }

  /* ---------------- import / export ---------------- */
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ title: chart.title, data: chart.data }, null, 1)], { type: 'application/json' })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'org-chart.json' })
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (file) => {
    if (!file) return
    try {
      const doc = JSON.parse(await file.text())
      const data = doc.data || doc
      if (!Array.isArray(data.properties) || !Array.isArray(data.shared)) throw new Error('This file is not an org chart export')
      const defaultDepts = depts.filter((d) => ['hr', 'operations'].includes(d.slug)).map((d) => d.id)
      setDraft({ title: doc.title || 'Organisation Chart', data: withIds(data), department_ids: saved?.department_ids?.length ? saved.department_ids : defaultDepts })
      toast.success('Imported. Check it, then click Save.')
    } catch (err) {
      toast.error(err instanceof SyntaxError ? 'That file is not valid JSON' : err.message)
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  /* ---------------- render ---------------- */
  if (loading && !saved) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><ErrorState message={error} onRetry={reload} /></div>

  const crumbs = fromDept
    ? [{ label: 'Departments', to: '/' }, { label: fromDept.name, to: `/departments/${fromDept.id}` }, { label: 'Org chart' }]
    : [{ label: 'Departments', to: '/' }, { label: 'Org chart' }]

  if (!chart) {
    return (
      <div className="page">
        <Breadcrumbs items={crumbs} />
        <EmptyState icon={Network} title="No org chart yet"
          action={isAdmin && <>
            <button className="btn btn--primary" onClick={() => fileRef.current?.click()}><Upload size={16} /> Import org chart file</button>
            <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} />
          </>}>
          {isAdmin ? 'Import the org chart file to get started. You can edit everything afterwards.' : 'The organisation chart will appear here.'}
        </EmptyState>
      </div>
    )
  }

  const d = chart.data
  const opsPath = ['properties', pIndex, 'operations']
  const ops = prop.operations
  const updated = editing ? 'Unsaved changes' : `Updated ${d.updated_label || toDate(saved.updated_at)?.toLocaleDateString()}`

  return (
    <div className={`page page--wide oc${editing ? ' oc--editing' : ''}`} style={{ '--hotel': prop.color }}>
      <div className="no-print"><Breadcrumbs items={crumbs} /></div>

      {/* header */}
      <header className="oc-header">
        <div className="oc-header__title">
          {d.eyebrow && <p className="eyebrow">{d.eyebrow}</p>}
          <h1 className="page-title">{chart.title}</h1>
          <p className="oc-header__hotel">{prop.name}</p>
          <p className="muted oc-header__updated">{updated}{saved?.departments?.length && !editing ? ` · shown under ${saved.departments.map((x) => x.name).join(' and ')}` : ''}</p>
        </div>
        <div className="oc-leaders">
          {d.leaders.map((l, i) => (
            <button key={l.id} type="button" className="oc-leader" disabled={!editing}
              onClick={() => setModal({ kind: 'leader', path: ['leaders', i], value: l })}>
              <span className="oc-leader__initials">{l.initials}</span>
              <span className="oc-leader__text">
                <strong>{l.name}</strong>
                <small>{l.title}</small>
                <span>{[l.email, l.phone].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
          ))}
          {editing && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => openNew(['leaders'], blankLeader(), 'leader')}>
              <Plus size={14} /> Leader
            </button>
          )}
        </div>
      </header>

      {/* toolbar */}
      <div className="oc-toolbar no-print">
        <div className="oc-tabs" role="tablist">
          {props.map((p, i) => (
            <button key={p.id} role="tab" aria-selected={i === pIndex} className={`oc-tab${i === pIndex ? ' is-on' : ''}`}
              style={{ '--c': p.color }} onClick={() => setHotel(p.code)}>
              <span className="oc-tab__dot" />{p.name}
            </button>
          ))}
        </div>
        <div className="search oc-search">
          <Search size={16} />
          <input placeholder="Find a person, role, email…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <span className="oc-search__count">{hitCount} found</span>}
        </div>
        <div className="oc-actions">
          {!editing && <button className="btn btn--ghost btn--sm" onClick={() => window.print()}><Printer size={15} /> Print / PDF</button>}
          {isAdmin && !editing && (
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'history' })}><History size={15} /> History</button>
              <button className="btn btn--primary btn--sm" onClick={startEdit}><Pencil size={15} /> Edit chart</button>
            </>
          )}
          {editing && (
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'settings' })}><Settings2 size={15} /> Settings</button>
              <button className="btn btn--ghost btn--sm" onClick={exportJson}><Download size={15} /> Export</button>
              <button className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}><Upload size={15} /> Import</button>
              <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} />
            </>
          )}
        </div>
      </div>

      {editing && (
        <p className="oc-edit-hint no-print">
          <Info size={14} /> Editing. Use the small buttons on each card and section. Sections in <b>Group</b> are shared by every hotel tab;
          <b> Hotel Operations</b> belongs to {prop.name} only. Nothing is saved until you click <b>Save</b>.
        </p>
      )}

      {/* legend */}
      <details className="oc-legend no-print">
        <summary>Legend &amp; notes</summary>
        <div className="oc-legend__badges">
          <span className="oc-badge oc-badge--joining">JOINING / VACANT</span><span className="oc-badge oc-badge--leaving">LEAVING</span>
          <span className="oc-badge oc-badge--part-time">PT PART-TIME</span><span className="oc-badge oc-badge--remote">REMOTE</span>
          <span className="oc-badge oc-badge--external">EXTERNAL</span><span className="oc-badge oc-badge--in-house">IN-HOUSE</span>
        </div>
        <p>P personal no. · CP company no. · C corporate no. · WA WhatsApp · CL laptop · CD desktop · DP duty phone · RP reservation phone · LL landline · A cost-centre approver · M cost-centre maker</p>
        {d.legend_notes.map((n, i) => <p key={i}>{n}</p>)}
      </details>

      {/* shared sections */}
      <h2 className="oc-band">Group <span className="muted">· the same for every hotel</span></h2>
      <div className="oc-row">
        {d.shared.map((s, i) => (
          <OrgSection key={s.id} section={s} path={['shared', i]} q={query} edit={editing} act={act} top />
        ))}
        {editing && (
          <button type="button" className="oc-add-col" onClick={() => openNew(['shared'], blankSection(), 'section')}>
            <Plus size={16} /> Add group section
          </button>
        )}
      </div>

      {/* this hotel's operations */}
      <section className="oc-ops">
        <div className="oc-ops__bar">
          {ops.name}
          {editing && (
            <span className="oc-ops__tools">
              <button type="button" onClick={() => act('editSection', opsPath)} title="Rename"><Pencil size={12} /></button>
              <button type="button" onClick={() => act('addPerson', opsPath)} title="Add head person"><Plus size={12} /></button>
            </span>
          )}
        </div>
        {ops.note && <div className="oc-note oc-note--center">{ops.note}</div>}
        {ops.people.length > 0 && (
          <div className="oc-ops__head">
            {ops.people.map((p, i) => (
              <PersonCard key={p.id} person={p} q={query} edit={editing}
                onEdit={() => act('editPerson', [...opsPath, 'people', i])}
                onMove={(dir) => act('move', [...opsPath, 'people', i], dir)}
                onDelete={() => act('delete', [...opsPath, 'people', i], p.name)} />
            ))}
          </div>
        )}
        <div className="oc-row oc-row--ops">
          {ops.subsections.map((s, i) => (
            <OrgSection key={s.id} section={s} path={[...opsPath, 'subsections', i]} q={query} edit={editing} act={act} top />
          ))}
          {editing && (
            <button type="button" className="oc-add-col" onClick={() => openNew([...opsPath, 'subsections'], blankSection(), 'section')}>
              <Plus size={16} /> Add department
            </button>
          )}
        </div>
      </section>

      {/* save bar */}
      {editing && (
        <div className="oc-savebar no-print">
          <span>{dirty ? 'You have unsaved changes.' : 'No changes yet.'} Saving updates the chart everywhere it is shown.</span>
          <button className="btn btn--ghost" onClick={cancelEdit} disabled={busy}><X size={15} /> {dirty ? 'Discard' : 'Close'}</button>
          <button className="btn btn--primary" onClick={save} disabled={busy || !dirty}><Save size={15} /> {busy ? 'Saving…' : 'Save'}</button>
        </div>
      )}

      {/* editors */}
      <PersonModal open={modal?.kind === 'person'} value={modal?.value} onClose={closeModal} onApply={applyModal} />
      <BoxModal open={modal?.kind === 'box'} value={modal?.value} onClose={closeModal} onApply={applyModal} />
      <SectionModal open={modal?.kind === 'section'} value={modal?.value} onClose={closeModal} onApply={applyModal} />
      <LeaderModal open={modal?.kind === 'leader'} value={modal?.value} onClose={closeModal} onApply={applyModal}
        onDelete={!modal?.isNew ? () => { setData((x) => editIn(x, modal.path, (p, k) => p.splice(k, 1))); setModal(null) } : undefined} />
      <SettingsModal open={modal?.kind === 'settings'} value={chart} departments={depts} onClose={() => setModal(null)}
        onApply={(v) => { setDraft((x) => ({ ...x, ...v })); setModal(null); if (!v.data.properties.some((p) => p.code === prop.code)) setHotel(v.data.properties[0].code) }} />
      {modal?.kind === 'history' && <HistoryModal onClose={() => setModal(null)} onRestored={() => { setModal(null); reload() }} />}
    </div>
  )
}

/** People + bullet names matching the search on the current tab (shared + this hotel). */
function countHits(data, pIndex, q) {
  let n = 0
  const walk = (s) => {
    s.people.forEach((p) => { if (matches(q, p.name, p.title, p.emails, p.phone, p.codes)) n++ })
    s.boxes.forEach((b) => b.groups.forEach((g) => g.names.forEach((x) => { if (matches(q, x)) n++ })))
    s.subsections.forEach(walk)
  }
  data.shared.forEach(walk)
  walk(data.properties[pIndex].operations)
  return n
}

function HistoryModal({ onClose, onRestored }) {
  const toast = useToast()
  const { data, loading, error } = useFetch(listOrgChartRevisions)
  const restore = async (r) => {
    if (!window.confirm(`Go back to the version saved ${toDate(r.saved_at).toLocaleString()} by ${r.saved_by}? The current version is kept in history.`)) return
    try {
      await restoreOrgChartRevision(r.id)
      toast.success('Earlier version restored')
      onRestored()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  return (
    <Modal open title="Earlier versions" onClose={onClose} width={560}>
      {loading && <Spinner />}
      {error && <p className="form__error">{error}</p>}
      {data && data.length === 0 && <p className="muted">No earlier versions yet. Each time the chart is saved, the previous version is kept here.</p>}
      {data && data.length > 0 && (
        <ul className="oc-history">
          {data.map((r) => (
            <li key={r.id}>
              <div><strong>{toDate(r.saved_at).toLocaleString()}</strong><span className="muted"> · {r.saved_by || '—'} · {r.people_count} people</span></div>
              <button className="btn btn--ghost btn--sm" onClick={() => restore(r)}>Restore</button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}