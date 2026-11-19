// What a logged-in user sees: their departments and the services inside them
import client from './client'

export const getDepartments = () => client.get('/departments').then((r) => r.data)
export const getDepartment = (id) => client.get(`/departments/${id}`).then((r) => r.data)
export const getDepartmentServices = (id) => client.get(`/departments/${id}/services`).then((r) => r.data)
export const getService = (id) => client.get(`/services/${id}`).then((r) => r.data)
