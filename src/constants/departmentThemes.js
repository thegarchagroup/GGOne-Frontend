import {
  Building2, CalendarCheck, ConciergeBell, Handshake, Landmark, Megaphone,
  PackageSearch, Sparkles, TrendingUp, Users, Wrench,
} from 'lucide-react'

// Brand sky blue #609BD9 for every department tile
const SKY = { from: '#609BD9', to: '#4a86c7', accent: '#ffffff' }

/**
 * Default card artwork for each department, used until the admin uploads a picture.
 * Keyed by department slug; anything not listed (new departments) gets FALLBACK_THEME.
 */
export const DEPARTMENT_THEMES = {
  engineering: { icon: Wrench, ...SKY },
  finance: { icon: Landmark, ...SKY },
  hr: { icon: Users, ...SKY },
  marketing: { icon: Megaphone, ...SKY },
  operations: { icon: ConciergeBell, ...SKY },
  procurement: { icon: PackageSearch, ...SKY },
  reservations: { icon: CalendarCheck, ...SKY },
  revenue: { icon: TrendingUp, ...SKY },
  sales: { icon: Handshake, ...SKY },
  trinity: { icon: Sparkles, ...SKY },
}

export const FALLBACK_THEME = { icon: Building2, ...SKY }

export const themeFor = (slug) => DEPARTMENT_THEMES[slug] || FALLBACK_THEME