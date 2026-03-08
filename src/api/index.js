import { apiClient } from './client'
import {
  mockDashboard, mockNotes, mockCoding, mockDischarge,
  mockPriorAuth, mockUsers, mockAuditLogs, mockAnalytics,
  mockUser,
} from '../lib/mockData'

const DEMO = false

const delay = (ms = 600) => new Promise(r => setTimeout(r, ms))

export const authApi = {
  login: async (email, password) => {
    if (DEMO) {
      await delay(800)
      const isAdmin = email.includes('admin')
      const user = isAdmin
        ? { id: 'admin-001', email, first_name: 'James', last_name: 'Morgan', role: 'admin', tenant_id: 'clinic-001' }
        : { ...mockUser, email }
      const token = 'demo-jwt-token'
      return { token, refresh_token: 'demo-refresh', user }
    }
    const { data } = await apiClient.post('/auth/login', { email, password })
    return data
  },
  register: async (payload) => {
    if (DEMO) {
      await delay(1000)
      return { message: 'User registered successfully', user_id: `user-${Date.now()}` }
    }
    const { data } = await apiClient.post('/auth/register', payload)
    return data
  },
  me: async () => {
    if (DEMO) { await delay(300); return mockUser }
    const { data } = await apiClient.get('/auth/me')
    return data
  },
}

export const dashboardApi = {
  getOverview: async () => {
    if (DEMO) { await delay(500); return mockDashboard }
    const { data } = await apiClient.get('/doctor/dashboard/overview')
    return data
  },
}

export const notesApi = {
  list: async (params = {}) => {
    if (DEMO) {
      await delay(400)
      let notes = [...mockNotes]
      if (params.status) notes = notes.filter(n => n.status === params.status)
      return { data: notes, total: notes.length, page: 1, limit: 20 }
    }
    const { data } = await apiClient.get('/doctor/notes/', { params })
    return data
  },
  get: async (id) => {
    if (DEMO) { await delay(300); return mockNotes.find(n => n.id === id) || mockNotes[0] }
    const { data } = await apiClient.get(`/doctor/notes/${id}`)
    return data
  },
  create: async (payload) => {
    if (DEMO) {
      await delay(1000)
      return { id: 'note-new', status: 'pending', job_id: 'job-001', poll_url: '/doctor/notes/note-new', message: 'Note processing initiated' }
    }
    const { data } = await apiClient.post('/doctor/notes', payload)
    return data
  },
  approve: async (id, overrides = {}) => {
    if (DEMO) { await delay(600); return { id, status: 'approved', approved_at: new Date().toISOString() } }
    const { data } = await apiClient.patch(`/doctor/notes/${id}/approve`, overrides)
    return data
  },
}

export const codingApi = {
  get: async (encounterId) => {
    if (DEMO) { await delay(500); return mockCoding }
    const { data } = await apiClient.get(`/doctor/codings/${encounterId}`)
    return data
  },
  submit: async (encounterId, payload) => {
    if (DEMO) { await delay(700); return { id: 'coding-001', status: 'submitted', submitted_at: new Date().toISOString() } }
    const { data } = await apiClient.post(`/doctor/codings/${encounterId}/submit`, payload)
    return data
  },
}

export const dischargeApi = {
  generate: async (encounterId) => {
    if (DEMO) { await delay(800); return { id: 'discharge-001', status: 'generating', poll_url: '/doctor/discharge/discharge-001' } }
    const { data } = await apiClient.post('/doctor/discharge/generate', { encounter_id: encounterId })
    return data
  },
  get: async (id) => {
    if (DEMO) { await delay(400); return mockDischarge }
    const { data } = await apiClient.get(`/doctor/discharge/${id}`)
    return data
  },
  finalize: async (id) => {
    if (DEMO) { await delay(900); return { id, status: 'finalized', download_url: '#', finalized_at: new Date().toISOString() } }
    const { data } = await apiClient.post(`/doctor/discharge/${id}/finalize`)
    return data
  },
}

export const priorAuthApi = {
  initiate: async (payload) => {
    if (DEMO) { await delay(800); return { id: 'pa-001', status: 'generating', poll_url: '/doctor/prior-auth/pa-001' } }
    const { data } = await apiClient.post('/doctor/prior-auth/initiate', payload)
    return data
  },
  get: async (id) => {
    if (DEMO) { await delay(400); return mockPriorAuth }
    const { data } = await apiClient.get(`/doctor/prior-auth/${id}`)
    return data
  },
  getLetter: async (id) => {
    if (DEMO) { await delay(300); return { download_url: '#', expires_in: 3600 } }
    const { data } = await apiClient.get(`/doctor/prior-auth/${id}/letter`)
    return data
  },
  finalize: async (id) => {
    if (DEMO) { await delay(700); return { id, status: 'finalized' } }
    const { data } = await apiClient.post(`/doctor/prior-auth/${id}/finalize`)
    return data
  },
}

export const adminApi = {
  listUsers: async (params = {}) => {
    if (DEMO) {
      await delay(400)
      let users = [...mockUsers]
      if (params.role) users = users.filter(u => u.role === params.role)
      if (params.is_active !== undefined) users = users.filter(u => u.is_active === params.is_active)
      return { data: users, total: users.length, page: 1, limit: 50 }
    }
    const { data } = await apiClient.get('/admin/users', { params })
    return data
  },
  createUser: async (payload) => {
    if (DEMO) {
      await delay(600)
      return { id: `user-${Date.now()}`, ...payload, is_active: true, created_at: new Date().toISOString() }
    }
    const { data } = await apiClient.post('/admin/users', payload)
    return data
  },
  updateUser: async (id, payload) => {
    if (DEMO) { await delay(500); return { id, ...payload, updated: true } }
    const { data } = await apiClient.patch(`/admin/users/${id}`, payload)
    return data
  },
  deleteUser: async (id) => {
    if (DEMO) { await delay(400); return { deleted: true } }
    await apiClient.delete(`/admin/users/${id}`)
    return { deleted: true }
  },
  getAuditLogs: async (params = {}) => {
    if (DEMO) { await delay(400); return { data: mockAuditLogs, total: mockAuditLogs.length, page: 1, limit: 50 } }
    const { data } = await apiClient.get('/admin/audit/logs', { params })
    return data
  },
  getAnalytics: async (params = {}) => {
    if (DEMO) { await delay(500); return mockAnalytics }
    const { data } = await apiClient.get('/admin/analytics/overview', { params })
    return data
  },
}
