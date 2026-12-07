// Helpers for reading and editing the org chart document (see backend schemas/org_chart_schemas.py)

export const newId = (prefix = 'x') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const blankPerson = () => ({
  id: newId('p'), name: '', title: '', emails: [], phone: '', codes: '', note: '',
  lead: false, status: '', status_date: '', badges: [],
})
export const blankBox = () => ({ id: newId('b'), heading: '', codes: '', groups: [] })
export const blankSection = (name = 'NEW SECTION') => ({ id: newId('s'), name, note: '', people: [], boxes: [], subsections: [] })
export const blankLeader = () => ({ id: newId('l'), initials: '', name: '', title: '', email: '', phone: '' })

/** Value at a path like ['shared', 2, 'people', 0] */
export const getIn = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj)

/** Returns a changed copy: fn(parent, key) mutates the copy at `path`. */
export function editIn(root, path, fn) {
  const next = structuredClone(root)
  fn(getIn(next, path.slice(0, -1)), path[path.length - 1], next)
  return next
}

export const moveItem = (list, i, dir) => {
  const j = i + dir
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
}

/** Bullet box <-> plain text. Lines starting with "-" or "•" are names; any other line starts a new label. */
export function boxToText(box) {
  return box.groups.map((g) => [g.label, ...g.names.map((n) => `- ${n}`)].filter((l) => l !== '').join('\n')).join('\n')
}
export function textToGroups(text) {
  const groups = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (/^[-•*]/.test(line)) {
      if (!groups.length) groups.push({ label: '', names: [] })
      groups[groups.length - 1].names.push(line.replace(/^[-•*]\s*/, ''))
    } else {
      groups.push({ label: line, names: [] })
    }
  }
  return groups
}

/** Does a person / name match the search text? */
export const matches = (q, ...fields) => !q || fields.flat().some((f) => (f || '').toLowerCase().includes(q))

/** Gives every item an id (older files may not have them) so React can track it. */
export function withIds(data) {
  const d = structuredClone(data)
  const sec = (s) => {
    s.id ||= newId('s')
    s.people.forEach((p) => (p.id ||= newId('p')))
    s.boxes.forEach((b) => (b.id ||= newId('b')))
    s.subsections.forEach(sec)
  }
  d.leaders.forEach((l) => (l.id ||= newId('l')))
  d.shared.forEach(sec)
  d.properties.forEach((p) => { p.id ||= newId('h'); sec(p.operations) })
  return d
}

export const STATUS = {
  joining: { label: 'JOINING', cls: 'oc-badge--joining' },
  vacant: { label: 'VACANT', cls: 'oc-badge--joining' },
  leaving: { label: 'LEAVING', cls: 'oc-badge--leaving' },
}
export const BADGES = ['REMOTE', 'EXTERNAL', 'IN-HOUSE', 'PART-TIME']
export const PROPERTY_COLORS = ['#b01c2e', '#6b2fa0', '#1452a8', '#609BD9', '#1f6b4f', '#a8843f', '#334155']