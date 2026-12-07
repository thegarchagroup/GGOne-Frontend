// Small editors used by the org chart page in edit mode (admins only)
import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Modal from '../common/Modal'
import { BADGES, PROPERTY_COLORS, blankSection, boxToText, newId, textToGroups } from '../../utils/orgChart'

const Footer = ({ onClose, form }) => (
  <>
    <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
    <button className="btn btn--primary" form={form}>Apply</button>
  </>
)

/* ------------------------------------------------------------------ person */
export function PersonModal({ open, value, onClose, onApply }) {
  const [f, setF] = useState(value)
  useEffect(() => { if (open) setF({ ...value, emailsText: value.emails.join('\n') }) }, [open, value])
  if (!open || !f) return null
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const toggleBadge = (b) => setF({ ...f, badges: f.badges.includes(b) ? f.badges.filter((x) => x !== b) : [...f.badges, b] })
  const submit = (e) => {
    e.preventDefault()
    const { emailsText, ...rest } = f
    onApply({ ...rest, name: rest.name.trim().toUpperCase(), title: rest.title.trim().toUpperCase(),
      emails: emailsText.split('\n').map((x) => x.trim()).filter(Boolean) })
  }
  return (
    <Modal open={open} onClose={onClose} title={value.name ? `Edit ${value.name}` : 'Add person'} width={620}
      footer={<Footer onClose={onClose} form="oc-person-form" />}>
      <form id="oc-person-form" className="form" onSubmit={submit}>
        <div className="form__row">
          <label className="field"><span className="field__label">Name *</span>
            <input value={f.name} onChange={set('name')} required maxLength={120} autoFocus /></label>
          <label className="field"><span className="field__label">Job title</span>
            <input value={f.title} onChange={set('title')} maxLength={200} placeholder="e.g. FRONT OFFICE MANAGER" /></label>
        </div>
        <div className="form__row">
          <label className="field"><span className="field__label">Email(s) — one per line</span>
            <textarea rows={2} value={f.emailsText} onChange={set('emailsText')} /></label>
          <label className="field"><span className="field__label">Phone line</span>
            <input value={f.phone} onChange={set('phone')} maxLength={120} placeholder="e.g. CP 8866 3784 · CL" /></label>
        </div>
        <div className="form__row">
          <label className="field"><span className="field__label">Cost-centre codes</span>
            <input value={f.codes} onChange={set('codes')} maxLength={300} placeholder="e.g. A: MXEN · M: VBFO" /></label>
          <label className="field"><span className="field__label">Note</span>
            <input value={f.note} onChange={set('note')} maxLength={200} placeholder="e.g. Reports to Jocelyn" /></label>
        </div>
        <div className="form__row">
          <label className="field"><span className="field__label">Status</span>
            <select value={f.status} onChange={set('status')}>
              <option value="">—</option><option value="joining">Joining</option><option value="vacant">Vacant</option><option value="leaving">Leaving</option>
            </select></label>
          <label className="field"><span className="field__label">Status date</span>
            <input value={f.status_date} onChange={set('status_date')} maxLength={20} placeholder="e.g. 17/12" disabled={!f.status} /></label>
        </div>
        <div className="field">
          <span className="field__label">Tags</span>
          <div className="chip-select">
            {BADGES.map((b) => (
              <label key={b} className={`chip${f.badges.includes(b) ? ' is-on' : ''}`}>
                <input type="checkbox" checked={f.badges.includes(b)} onChange={() => toggleBadge(b)} />{b}
              </label>
            ))}
          </div>
        </div>
        <label className="switch"><input type="checkbox" checked={f.lead} onChange={set('lead')} />
          <span className="switch__track" /><span>Head of section (gold card)</span></label>
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ bullet list box */
export function BoxModal({ open, value, onClose, onApply }) {
  const [f, setF] = useState(null)
  useEffect(() => { if (open) setF({ heading: value.heading, codes: value.codes, text: boxToText(value) }) }, [open, value])
  if (!open || !f) return null
  const submit = (e) => {
    e.preventDefault()
    onApply({ ...value, heading: f.heading.trim().toUpperCase(), codes: f.codes.trim(), groups: textToGroups(f.text.toUpperCase()) })
  }
  return (
    <Modal open={open} onClose={onClose} title="Edit list" width={520} footer={<Footer onClose={onClose} form="oc-box-form" />}>
      <form id="oc-box-form" className="form" onSubmit={submit}>
        <div className="form__row">
          <label className="field"><span className="field__label">Box heading (optional)</span>
            <input value={f.heading} onChange={(e) => setF({ ...f, heading: e.target.value })} placeholder="e.g. ON-SITE, OUTSOURCED" /></label>
          <label className="field"><span className="field__label">Codes (optional)</span>
            <input value={f.codes} onChange={(e) => setF({ ...f, codes: e.target.value })} placeholder="e.g. M: VBEVF, VBF" /></label>
        </div>
        <label className="field"><span className="field__label">Roles and names</span>
          <textarea rows={12} className="mono" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} autoFocus
            placeholder={'CHEF DE PARTIE\n- JAI\n- NAIM\nPART-TIME\n- JOSEPH'} /></label>
        <small className="muted">A line on its own is a role. Lines starting with <b>-</b> are the people in that role. Names under PART-TIME show in orange.</small>
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ section */
export function SectionModal({ open, value, onClose, onApply }) {
  const [f, setF] = useState(null)
  useEffect(() => { if (open) setF({ name: value.name, note: value.note }) }, [open, value])
  if (!open || !f) return null
  return (
    <Modal open={open} onClose={onClose} title="Edit section" width={480} footer={<Footer onClose={onClose} form="oc-sec-form" />}>
      <form id="oc-sec-form" className="form" onSubmit={(e) => { e.preventDefault(); onApply({ ...value, name: f.name.trim().toUpperCase(), note: f.note.trim() }) }}>
        <label className="field"><span className="field__label">Section name *</span>
          <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={120} autoFocus /></label>
        <label className="field"><span className="field__label">Phone / info line (optional, can be several lines)</span>
          <textarea rows={3} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="e.g. DP 8866 0549 · 1 DP" /></label>
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ leader (Chairman / CEO) */
export function LeaderModal({ open, value, onClose, onApply, onDelete }) {
  const [f, setF] = useState(null)
  useEffect(() => { if (open) setF(value) }, [open, value])
  if (!open || !f) return null
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <Modal open={open} onClose={onClose} title="Edit leader" width={560}
      footer={<>
        {onDelete && <button className="btn btn--ghost" onClick={onDelete} style={{ marginRight: 'auto' }}><Trash2 size={14} /> Remove</button>}
        <Footer onClose={onClose} form="oc-leader-form" />
      </>}>
      <form id="oc-leader-form" className="form" onSubmit={(e) => { e.preventDefault(); onApply({ ...f, name: f.name.toUpperCase(), title: f.title.toUpperCase(), initials: f.initials.toUpperCase() }) }}>
        <div className="form__row">
          <label className="field"><span className="field__label">Name *</span><input value={f.name} onChange={set('name')} required autoFocus /></label>
          <label className="field field--narrow"><span className="field__label">Initials</span><input value={f.initials} onChange={set('initials')} maxLength={4} /></label>
        </div>
        <label className="field"><span className="field__label">Title</span><input value={f.title} onChange={set('title')} /></label>
        <div className="form__row">
          <label className="field"><span className="field__label">Email</span><input value={f.email} onChange={set('email')} /></label>
          <label className="field"><span className="field__label">Phone</span><input value={f.phone} onChange={set('phone')} /></label>
        </div>
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ chart settings */
export function SettingsModal({ open, value, departments, onClose, onApply }) {
  const [f, setF] = useState(null)
  useEffect(() => {
    if (open) setF({ title: value.title, eyebrow: value.data.eyebrow, notes: value.data.legend_notes.join('\n'),
      department_ids: value.department_ids, properties: value.data.properties })
  }, [open, value])
  if (!open || !f) return null
  const setProp = (i, patch) => setF({ ...f, properties: f.properties.map((p, j) => (j === i ? { ...p, ...patch } : p)) })
  const addProp = () => setF({ ...f, properties: [...f.properties, {
    id: newId('h'), code: 'NEW', name: 'New hotel', color: PROPERTY_COLORS[f.properties.length % PROPERTY_COLORS.length],
    operations: blankSection('HOTEL OPERATIONS · NEW HOTEL'),
  }] })
  const toggleDept = (id) => setF({ ...f, department_ids: f.department_ids.includes(id) ? f.department_ids.filter((x) => x !== id) : [...f.department_ids, id] })
  const submit = (e) => {
    e.preventDefault()
    onApply({
      title: f.title.trim(), department_ids: f.department_ids,
      data: { ...value.data, eyebrow: f.eyebrow.trim(), legend_notes: f.notes.split('\n').map((x) => x.trim()).filter(Boolean),
        properties: f.properties.map((p) => ({ ...p, code: p.code.trim().toUpperCase() })) },
    })
  }
  return (
    <Modal open={open} onClose={onClose} title="Chart settings" width={680} footer={<Footer onClose={onClose} form="oc-settings-form" />}>
      <form id="oc-settings-form" className="form" onSubmit={submit}>
        <div className="form__row">
          <label className="field"><span className="field__label">Title *</span><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></label>
          <label className="field"><span className="field__label">Line above the title</span><input value={f.eyebrow} onChange={(e) => setF({ ...f, eyebrow: e.target.value })} /></label>
        </div>
        <div className="field">
          <span className="field__label">Show this chart under these departments</span>
          <div className="chip-select">
            {departments.map((d) => (
              <label key={d.id} className={`chip${f.department_ids.includes(d.id) ? ' is-on' : ''}`}>
                <input type="checkbox" checked={f.department_ids.includes(d.id)} onChange={() => toggleDept(d.id)} />{d.name}
              </label>
            ))}
          </div>
          <small className="muted">It's one chart: editing it from any of these departments changes it everywhere.</small>
        </div>
        <div className="field">
          <span className="field__label">Hotels (one tab each)</span>
          <div className="oc-props">
            {f.properties.map((p, i) => (
              <div key={p.id} className="oc-props__row">
                <input type="color" value={p.color} onChange={(e) => setProp(i, { color: e.target.value })} aria-label="Colour" />
                <input value={p.code} maxLength={6} onChange={(e) => setProp(i, { code: e.target.value })} aria-label="Code" className="oc-props__code" />
                <input value={p.name} onChange={(e) => setProp(i, { name: e.target.value })} aria-label="Hotel name" />
                <button type="button" className="icon-btn icon-btn--danger" disabled={f.properties.length === 1}
                  onClick={() => window.confirm(`Remove ${p.name} and its whole Hotel Operations section?`) && setF({ ...f, properties: f.properties.filter((_, j) => j !== i) })}
                  aria-label="Remove hotel"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={addProp} style={{ alignSelf: 'flex-start' }}><Plus size={14} /> Add hotel</button>
        </div>
        <label className="field"><span className="field__label">Legend notes — one per line</span>
          <textarea rows={4} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
      </form>
    </Modal>
  )
}