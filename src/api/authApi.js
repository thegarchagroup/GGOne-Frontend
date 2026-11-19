import client from './client'

export const login = (username, password) =>
  client.post('/auth/login', { username, password }).then((r) => r.data)

export const fetchMe = () => client.get('/auth/me').then((r) => r.data)

export const changePassword = (current_password, new_password) =>
  client.post('/auth/change-password', { current_password, new_password })
