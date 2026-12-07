// Colour choices for a service card's public panel. Key is what's saved on the service ("" = sky blue, the default).
export const SERVICE_COLORS = {
  sky:      { name: 'Sky blue', panel: ['#76abe2', '#609BD9', '#4f89c8'], eyebrow: '#ffffff', title: '#ffffff', sub: '#f2f7fd', btnBg: '#ffffff', btnText: '#2f6aa8', shadow: true },
  navy:     { name: 'Navy',     panel: ['#1a56a6', '#0f3e7c', '#0a2f62'], eyebrow: '#9cc3ff', title: '#ffffff', sub: '#d6e4ff', btnBg: '#eaf2ff', btnText: '#0f3e7c' },
  brown:    { name: 'Brown',    panel: ['#7a4510', '#663708', '#4f2905'], eyebrow: '#f2c27a', title: '#fdebd0', sub: '#f0d3a8', btnBg: '#f8e5c8', btnText: '#5b3208' },
  green:    { name: 'Green',    panel: ['#2c6b50', '#1f4d3a', '#163a2b'], eyebrow: '#a8e0c2', title: '#eafaf1', sub: '#c4e8d4', btnBg: '#e3f5ea', btnText: '#1f4d3a' },
  burgundy: { name: 'Burgundy', panel: ['#8a2a44', '#6b1f33', '#511726'], eyebrow: '#ffb3c4', title: '#fff0f3', sub: '#f3c7d1', btnBg: '#fbe4ea', btnText: '#6b1f33' },
  teal:     { name: 'Teal',     panel: ['#11707a', '#0d5560', '#09404a'], eyebrow: '#9fe6ea', title: '#ecfeff', sub: '#c2eef0', btnBg: '#e0f7f8', btnText: '#0d5560' },
  plum:     { name: 'Plum',     panel: ['#6a4296', '#4a2d6b', '#38214f'], eyebrow: '#d9c2ff', title: '#f7f0ff', sub: '#dccdf2', btnBg: '#efe6fb', btnText: '#4a2d6b' },
  slate:    { name: 'Slate',    panel: ['#475569', '#334155', '#1e293b'], eyebrow: '#cbd5e1', title: '#f8fafc', sub: '#d5dce6', btnBg: '#eef2f7', btnText: '#334155' },
}

export const colorFor = (key) => SERVICE_COLORS[key] || SERVICE_COLORS.sky

/** CSS variables for a card, so the stylesheet can use them */
export const colorVars = (key) => {
  const c = colorFor(key)
  return {
    '--p1': c.panel[0], '--p2': c.panel[1], '--p3': c.panel[2],
    '--eyebrow': c.eyebrow, '--ptitle': c.title, '--psub': c.sub, '--btn-bg': c.btnBg, '--btn-text': c.btnText,
    // light panels get a subtle grey outline/shadow on their white text
    '--tshadow': c.shadow ? '0 1px 2px rgba(40, 60, 90, .35), 0 0 1px rgba(40, 60, 90, .45)' : 'none',
  }
}