import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, FolderPlus, ListPlus, Mail, Pencil, Phone, Trash2, UserPlus } from 'lucide-react'
import { BADGES, STATUS, matches } from '../../utils/orgChart'

/* ------------------------------------------------------------------ person card */
export function PersonCard({ person, q, edit, onEdit, onMove, onDelete }) {
  const hit = q && matches(q, person.name, person.title, person.emails, person.phone, person.codes)
  const dim = q && !hit
  const st = STATUS[person.status]
  return (
    <div className={`oc-person${person.lead ? ' is-lead' : ''}${person.status ? ` is-${person.status}` : ''}${hit ? ' is-hit' : ''}${dim ? ' is-dim' : ''}`}>
      {(st || person.badges.length > 0) && (
        <div className="oc-person__badges">
          {st && <span className={`oc-badge ${st.cls}`}>{st.label}{person.status_date ? ` ${person.status_date}` : ''}</span>}
          {person.badges.map((b) => <span key={b} className={`oc-badge oc-badge--${b.toLowerCase()}`}>{b === 'PART-TIME' ? 'PT' : b}</span>)}
        </div>
      )}
      <div className="oc-person__name">{person.name || 'NEW PERSON'}</div>
      {person.title && <div className="oc-person__title">{person.title}</div>}
      {person.emails.map((e) => (
        <a key={e} className="oc-person__email" href={`mailto:${e}`}>
          <Mail size={10} /><span>{e.includes('@') ? <>{e.split('@')[0]}<wbr />@{e.split('@').slice(1).join('@')}</> : e}</span>
        </a>
      ))}
      {person.phone && <div className="oc-person__phone"><Phone size={10} />{person.phone}</div>}
      {person.codes && <div className="oc-person__codes">{person.codes}</div>}
      {person.note && <div className="oc-person__note">{person.note}</div>}
      {edit && (
        <div className="oc-tools">
          <button type="button" onClick={onEdit} title="Edit person" aria-label="Edit person"><Pencil size={12} /></button>
          <button type="button" onClick={() => onMove(-1)} title="Move up" aria-label="Move up"><ArrowUp size={12} /></button>
          <button type="button" onClick={() => onMove(1)} title="Move down" aria-label="Move down"><ArrowDown size={12} /></button>
          <button type="button" className="danger" onClick={onDelete} title="Remove person" aria-label="Remove person"><Trash2 size={12} /></button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ bullet-list box */
export function ListBox({ box, q, edit, onEdit, onDelete }) {
  return (
    <div className={`oc-box${edit ? ' is-editable' : ''}`} onClick={edit ? onEdit : undefined}
      role={edit ? 'button' : undefined} tabIndex={edit ? 0 : undefined}
      onKeyDown={edit ? (e) => e.key === 'Enter' && onEdit() : undefined}>
      {box.heading && <div className="oc-box__heading">{box.heading}</div>}
      {box.groups.map((g, i) => (
        <div key={i} className={`oc-box__group${/part-?time/i.test(g.label) ? ' is-pt' : ''}`}>
          {g.label && <div className="oc-box__label">{g.label}</div>}
          {g.names.map((n, j) => (
            <div key={j} className={`oc-box__name${q && matches(q, n) ? ' is-hit' : ''}${q && !matches(q, n) ? ' is-dim' : ''}`}>{n}</div>
          ))}
        </div>
      ))}
      {box.codes && <div className="oc-person__codes">{box.codes}</div>}
      {edit && (
        <div className="oc-tools oc-tools--box">
          <button type="button" onClick={(e) => { e.stopPropagation(); onEdit() }} title="Edit list" aria-label="Edit list"><Pencil size={12} /></button>
          <button type="button" className="danger" onClick={(e) => { e.stopPropagation(); onDelete() }} title="Remove list" aria-label="Remove list"><Trash2 size={12} /></button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ section (recursive) */
/**
 * `path` points at this section inside the chart data; `act(type, path, extra)` performs edits in the page.
 * `top` = a column of the chart; nested sections render inside it side by side.
 */
export function OrgSection({ section, path, q, edit, act, top = false, canMove = true }) {
  return (
    <div className={`oc-section${top ? ' oc-section--top' : ''}${section.subsections.length ? ' has-subs' : ''}`}>
      <div className="oc-section__head">{section.name}</div>
      {edit && (
        <div className="oc-section__tools">
          <button type="button" onClick={() => act('editSection', path)} title="Rename / phone line"><Pencil size={12} /></button>
          <button type="button" onClick={() => act('addPerson', path)} title="Add person"><UserPlus size={12} /></button>
          <button type="button" onClick={() => act('addBox', path)} title="Add list (bullets)"><ListPlus size={12} /></button>
          <button type="button" onClick={() => act('addSub', path)} title="Add sub-section"><FolderPlus size={12} /></button>
          {canMove && <>
            <button type="button" onClick={() => act('moveSection', path, -1)} title="Move left"><ArrowLeft size={12} /></button>
            <button type="button" onClick={() => act('moveSection', path, 1)} title="Move right"><ArrowRight size={12} /></button>
            <button type="button" className="danger" onClick={() => act('deleteSection', path)} title="Remove section"><Trash2 size={12} /></button>
          </>}
        </div>
      )}
      {section.note && <div className="oc-note">{section.note}</div>}

      {section.people.length > 0 && (
        <div className="oc-stack">
          {section.people.map((p, i) => (
            <PersonCard key={p.id} person={p} q={q} edit={edit}
              onEdit={() => act('editPerson', [...path, 'people', i])}
              onMove={(dir) => act('move', [...path, 'people', i], dir)}
              onDelete={() => act('delete', [...path, 'people', i], p.name)} />
          ))}
        </div>
      )}

      {section.boxes.length > 0 && (
        <div className="oc-stack">
          {section.boxes.map((b, i) => (
            <ListBox key={b.id} box={b} q={q} edit={edit}
              onEdit={() => act('editBox', [...path, 'boxes', i])}
              onDelete={() => act('delete', [...path, 'boxes', i], 'this list')} />
          ))}
        </div>
      )}

      {section.subsections.length > 0 && (
        <div className="oc-subs">
          {section.subsections.map((s, i) => (
            <OrgSection key={s.id} section={s} path={[...path, 'subsections', i]} q={q} edit={edit} act={act} />
          ))}
        </div>
      )}
    </div>
  )
}

export { BADGES }