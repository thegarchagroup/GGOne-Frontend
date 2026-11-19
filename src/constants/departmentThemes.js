import {
  Building2, CalendarCheck, ConciergeBell, Handshake, Landmark, Megaphone,
  PackageSearch, Sparkles, TrendingUp, Users, Wrench,
} from 'lucide-react'

/**
 * Default card artwork for each department, used until the admin uploads a picture.
 * Keyed by department slug; anything not listed (new departments) gets FALLBACK_THEME.
 */
export const DEPARTMENT_THEMES = {
  engineering:  { icon: Wrench,        from: '#24344d', to: '#4d6b8a', accent: '#9fc2e0' },
  finance:      { icon: Landmark,      from: '#1f3b33', to: '#3f6b5c', accent: '#a9d4c0' },
  hr:           { icon: Users,         from: '#4a2b3c', to: '#8a5470', accent: '#f0bcd4' },
  marketing:    { icon: Megaphone,     from: '#5a2a1f', to: '#b0573a', accent: '#ffc6a8' },
  operations:   { icon: ConciergeBell, from: '#2b2620', to: '#6e5a3c', accent: '#e3c48e' },
  procurement:  { icon: PackageSearch, from: '#2c3a26', to: '#5f7a45', accent: '#cde2a6' },
  reservations: { icon: CalendarCheck, from: '#1e2f4a', to: '#3c5f99', accent: '#b6cdf5' },
  revenue:      { icon: TrendingUp,    from: '#3d2f12', to: '#9a7425', accent: '#f2d58c' },
  sales:        { icon: Handshake,     from: '#3a1f2e', to: '#7a3c58', accent: '#f2b5cf' },
  trinity:      { icon: Sparkles,      from: '#2a2346', to: '#5b4c99', accent: '#cbbff7' },
}

export const FALLBACK_THEME = { icon: Building2, from: '#2b2925', to: '#5c564c', accent: '#d9cdb8' }

export const themeFor = (slug) => DEPARTMENT_THEMES[slug] || FALLBACK_THEME
