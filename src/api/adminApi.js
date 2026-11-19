// Admin-only endpoints
import client from './client'

// Admin accounts
export const listUsers = (params = {}) => client.get('/admin/users', { params }).then((r) => r.data)
export const createUser = (data) => client.post('/admin/users', data).then((r) => r.data)
export const updateUser = (id, data) => client.put(`/admin/users/${id}`, data).then((r) => r.data)
export const deleteUser = (id) => client.delete(`/admin/users/${id}`)

// Departments (this list includes hidden ones)
export const listAllDepartments = () => client.get('/admin/departments').then((r) => r.data)
export const createDepartment = (data) => client.post('/admin/departments', data).then((r) => r.data)
export const updateDepartment = (id, data) => client.put(`/admin/departments/${id}`, data).then((r) => r.data)
export const deleteDepartment = (id) => client.delete(`/admin/departments/${id}`)

// Services
export const listServices = (params = {}) => client.get('/admin/services', { params }).then((r) => r.data)
export const createService = (data) => client.post('/admin/services', data).then((r) => r.data)
export const updateService = (id, data) => client.put(`/admin/services/${id}`, data).then((r) => r.data)
export const deleteService = (id) => client.delete(`/admin/services/${id}`)

// Card pictures
export const uploadImage = (file) => {
  const form = new FormData()
  form.append('file', file)
  return client.post('/admin/uploads/image', form).then((r) => r.data.url)
}
