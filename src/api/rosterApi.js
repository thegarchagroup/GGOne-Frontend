import client from './client'

export const unlockRoster = (pin) => client.post('/hr/roster/unlock', { pin }).then((r) => r.data)
export const getRoster = (pin, refresh = false) =>
  client.get('/hr/roster', { params: refresh ? { refresh: true } : {}, headers: { 'X-Roster-Pin': pin } }).then((r) => r.data)