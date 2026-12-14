import {
  AppWindow, BarChart3, BedDouble, CalendarDays, ClipboardList, ConciergeBell, FileText, Globe,
  Hotel, KeyRound, Mail, MapPin, QrCode, ShoppingCart, Users, Utensils, Wrench,
} from 'lucide-react'

/** Laptop with a bar chart (same line style as the lucide icons) */
function LaptopChart({ size = 24, strokeWidth = 2, ...rest }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" />
      <path d="M9 13v-2" /><path d="M12 13V9" /><path d="M15 13v-3" />
    </svg>
  )
}

// Icon shown in the middle of a service's public panel. The key is saved in the public link's `code`
// (max 10 characters; the backend stores it in capitals, so lookups ignore case). Unknown/empty = "app".
export const SERVICE_ICONS = {
  laptop: { name: 'Laptop & chart', Icon: LaptopChart },
  bell: { name: 'Cloche', Icon: ConciergeBell },
  pin: { name: 'Map pin', Icon: MapPin },
  calendar: { name: 'Calendar', Icon: CalendarDays },
  dining: { name: 'Dining', Icon: Utensils },
  room: { name: 'Room', Icon: BedDouble },
  hotel: { name: 'Hotel', Icon: Hotel },
  wrench: { name: 'Maintenance', Icon: Wrench },
  checklist: { name: 'Checklist', Icon: ClipboardList },
  chart: { name: 'Chart', Icon: BarChart3 },
  qr: { name: 'QR code', Icon: QrCode },
  mail: { name: 'Email', Icon: Mail },
  people: { name: 'People', Icon: Users },
  key: { name: 'Key', Icon: KeyRound },
  cart: { name: 'Purchasing', Icon: ShoppingCart },
  file: { name: 'Document', Icon: FileText },
  globe: { name: 'Website', Icon: Globe },
  app: { name: 'App', Icon: AppWindow },
}

export const iconKey = (code) => (SERVICE_ICONS[(code || '').toLowerCase()] ? (code || '').toLowerCase() : 'app')
export const iconFor = (code) => SERVICE_ICONS[iconKey(code)].Icon