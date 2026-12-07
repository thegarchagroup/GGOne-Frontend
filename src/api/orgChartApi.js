import client from './client'

// Open: anyone can view. Returns null when no chart has been set up yet.
export const getOrgChart = () =>
  client.get('/org-chart').then((r) => r.data).catch((err) => {
    if (err.response?.status === 404) return null
    throw err
  })

// Admin
export const saveOrgChart = (body) => client.put('/admin/org-chart', body).then((r) => r.data)
export const listOrgChartRevisions = () => client.get('/admin/org-chart/revisions').then((r) => r.data)
export const restoreOrgChartRevision = (id) => client.post(`/admin/org-chart/revisions/${id}/restore`).then((r) => r.data)