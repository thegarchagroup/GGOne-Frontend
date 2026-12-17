// SAMPLE DATA for the HR Hub, until the real figures are connected.
// Replace the contents of this file (same shape) when the real leaderboard and SOP data is ready.

export const SAMPLE = true // shows a "Sample data" tag on the page while true

export const LEADERBOARD = {
  month: 'December 2026',
  // TA = TripAdvisor review mentions · MVR = definition to confirm
  entries: [
    { rank: 1, name: 'Staff Member A', hotel: 'Hotel One', amount: 500, ta: 8, mvr: 5, photo: null },
    { rank: 2, name: 'Staff Member B', hotel: 'Hotel Two', amount: 400, ta: 4, mvr: 2, photo: null },
    { rank: 3, name: 'Staff Member C', hotel: 'Hotel Three', amount: 200, ta: 2, mvr: 1, photo: null },
    { rank: 4, name: 'Staff Member D', hotel: 'Hotel One', reviews: 6 },
    { rank: 5, name: 'Staff Member E', hotel: 'Hotel Two', reviews: 5 },
    { rank: 6, name: 'Staff Member F', hotel: 'Hotel Three', reviews: 4 },
    { rank: 7, name: 'Staff Member G', hotel: 'Hotel One', reviews: 3 },
  ],
}

export const SOPS = [
  { code: 'HR-001', title: 'Onboarding a new team member', department: 'Human Resources', updated: '2026-11-02' },
  { code: 'HR-002', title: 'Leave applications and approvals', department: 'Human Resources', updated: '2026-10-18' },
  { code: 'FO-001', title: 'Guest check-in', department: 'Front Office', updated: '2026-09-30' },
  { code: 'FO-002', title: 'Guest check-out and billing', department: 'Front Office', updated: '2026-09-30' },
  { code: 'HK-001', title: 'Room cleaning standard', department: 'Housekeeping', updated: '2026-08-21' },
  { code: 'HK-002', title: 'Lost and found', department: 'Housekeeping', updated: '2026-07-11' },
  { code: 'FB-001', title: 'In-room dining order handling', department: 'Food & Beverage', updated: '2026-10-05' },
  { code: 'EN-001', title: 'Maintenance request (RPM)', department: 'Engineering', updated: '2026-11-20' },
  { code: 'RS-001', title: 'Pre-arrival email', department: 'Reservations', updated: '2026-11-12' },
]