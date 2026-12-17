// On-site printed collateral shown in Operations → Collateral.
// Files live in  public/collateral/review-cards/  (PDF)  and  public/collateral/thumbs/  (cover image).
// To add a piece: put the PDF (and a cover .jpg) in those folders, add a line to COLLATERAL,
// and add a line to COLLATERAL_ACTIVITY so the hub's Activity Log shows the change.
// Menus are not listed here: they are read live from Hotel Manager's Hub → "Menus".

export const PROPERTIES = ['The Maxwell Reserve', 'The Serangoon House', 'The Vagabond Club', 'F&B Outlets']

const card = (file, title, property, platform) => ({
  id: file,
  type: 'review-card',
  title,
  property,
  platform, // 'Google & Tripadvisor' | 'Marriott Bonvoy'
  pdf: `collateral/review-cards/${file}.pdf`,
  thumb: `collateral/thumbs/${file}.jpg`,
  pages: 2,
  size: '5.6 × 9.1 cm',
})

export const COLLATERAL = [
  card('maxwell-reserve-google-tripadvisor', 'Google & Tripadvisor review card', 'The Maxwell Reserve', 'Google & Tripadvisor'),
  card('maxwell-reserve-marriott', 'Marriott review card', 'The Maxwell Reserve', 'Marriott Bonvoy'),
  card('serangoon-house-google-tripadvisor', 'Google & Tripadvisor review card', 'The Serangoon House', 'Google & Tripadvisor'),
  card('serangoon-house-marriott', 'Marriott review card', 'The Serangoon House', 'Marriott Bonvoy'),
  card('vagabond-club-google-tripadvisor', 'Google & Tripadvisor review card', 'The Vagabond Club', 'Google & Tripadvisor'),
  card('vagabond-club-marriott', 'Marriott review card', 'The Vagabond Club', 'Marriott Bonvoy'),
  card('cultivate-google-tripadvisor', 'Cultivate', 'F&B Outlets', 'Google & Tripadvisor'),
  card('isabel-google-tripadvisor', 'Isabel', 'F&B Outlets', 'Google & Tripadvisor'),
  card('polo-bar-steakhouse-google-tripadvisor', 'Polo Bar Steakhouse', 'F&B Outlets', 'Google & Tripadvisor'),
  card('shikar-google-tripadvisor', 'Shikar', 'F&B Outlets', 'Google & Tripadvisor'),
  card('gup-shup-google-tripadvisor', 'Gup Shup', 'F&B Outlets', 'Google & Tripadvisor'),
  card('the-whiskey-library-google-tripadvisor', 'The Whiskey Library', 'F&B Outlets', 'Google & Tripadvisor'),
]

// Activity Log for this hub (structural and data-source changes). Newest first.
export const COLLATERAL_ACTIVITY = [
  { date: '2026-12-17', by: 'ai@thegarchagroup.com', action: 'Data source', details: 'Menus linked live from Hotel Manager\'s Hub → "Menus" (not copied).' },
  { date: '2026-12-17', by: 'ai@thegarchagroup.com', action: 'Added', details: '12 review cards: Google & Tripadvisor and Marriott for the 3 hotels; Google & Tripadvisor for 6 F&B outlets.' },
  { date: '2026-12-17', by: 'ai@thegarchagroup.com', action: 'Created', details: 'Collateral hub created under Operations with tabs Menus, Review Cards and Activity Log.' },
]