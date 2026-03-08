import React, { useState, useEffect, useCallback } from 'react'
import {
  Users, Plus, Search, Edit3, Trash2, ToggleLeft, ToggleRight,
  Loader2, AlertCircle, CheckCircle2, X, Save, ShieldCheck,
  Stethoscope, UserCog, CreditCard, ChevronDown
} from 'lucide-react'
import { adminApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { getInitials, formatRelativeTime } from '../../lib/utils'

const ROLES = ['doctor', 'admin', 'nurse', 'biller']
const SPECIALTIES = ['Internal Medicine', 'Cardiology', 'Emergency Medicine', 'Pulmonology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Oncology', 'Radiology', 'Anesthesiology']

const ROLE_COLORS = {
  doctor: { bg: 'rgba(251,54,64,0.1)', text: '#FB3640', border: 'rgba(251,54,64,0.25)', icon: Stethoscope },
  admin: { bg: 'rgba(59,130,246,0.1)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)', icon: ShieldCheck },
  nurse: { bg: 'rgba(16,185,129,0.1)', text: '#10B981', border: 'rgba(16,185,129,0.25)', icon: UserCog },
  biller: { bg: 'rgba(245,158,11,0.1)', text: '#F59E0B', border: 'rgba(245,158,11,0.25)', icon: CreditCard },
}

function RoleBadge({ role }) {
  const c = ROLE_COLORS[role] || ROLE_COLORS.nurse
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      textTransform: 'capitalize',
    }}>
      <c.icon size={10} />
      {role}
    </span>
  )
}

function UserFormModal({ open, onClose, user, onSaved }) {
  const isEdit = !!user
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '',
    role: 'doctor', specialty: '', npi_number: '', is_active: true,
    ...(user || {}),
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) setForm({ first_name: '', last_name: '', email: '', password: '', role: 'doctor', specialty: '', npi_number: '', is_active: true, ...(user || {}) })
    setError('')
  }, [open, user])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.first_name || !form.last_name || !form.email) { setError('First name, last name, and email are required.'); return }
    if (!isEdit && !form.password) { setError('Password is required for new users.'); return }
    setLoading(true)
    setError('')
    try {
      if (isEdit) {
        const { password, ...rest } = form
        await adminApi.updateUser(user.id, password ? form : rest)
      } else {
        await adminApi.createUser(form)
      }
      onSaved()
      onClose()
    } catch { setError('Failed to save user. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? `Edit ${form.first_name} ${form.last_name}` : 'Add New User'} width={520}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="form-label">First Name</label>
            <input className="input-field" value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Jane" />
          </div>
          <div>
            <label className="form-label">Last Name</label>
            <input className="input-field" value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Smith" />
          </div>
        </div>

        <div>
          <label className="form-label">Email Address</label>
          <input className="input-field" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="doctor@clinic.com" />
        </div>

        <div>
          <label className="form-label">{isEdit ? 'New Password (leave blank to keep current)' : 'Password'}</label>
          <input className="input-field" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="form-label">Role</label>
            <select className="input-field" value={form.role} onChange={e => set('role', e.target.value)}>
              {ROLES.map(r => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          {form.role === 'doctor' && (
            <div>
              <label className="form-label">Specialty</label>
              <select className="input-field" value={form.specialty} onChange={e => set('specialty', e.target.value)}>
                <option value="">Select specialty</option>
                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}
        </div>

        {form.role === 'doctor' && (
          <div>
            <label className="form-label">NPI Number</label>
            <input className="input-field" value={form.npi_number} onChange={e => set('npi_number', e.target.value)} placeholder="10-digit NPI" style={{ fontFamily: 'monospace' }} />
          </div>
        )}

        {isEdit && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Account Status</div>
              <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.5)' }}>{form.is_active ? 'User can access the platform' : 'User access is disabled'}</div>
            </div>
            <button onClick={() => set('is_active', !form.is_active)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: form.is_active ? '#10B981' : 'rgba(184,193,190,0.3)', display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}>
              {form.is_active ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
        )}

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: 'rgba(251,54,64,0.08)', border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, fontSize: 12.5, color: '#FB3640' }}>
            <AlertCircle size={13} /> {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ flex: 2 }}>
            {loading ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : <><Save size={13} /> {isEdit ? 'Save Changes' : 'Create User'}</>}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const result = await adminApi.listUsers({ role: roleFilter || undefined })
      setUsers(result.data || [])
    } catch { console.error('Failed to load users') }
    finally { setLoading(false) }
  }, [roleFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleToggle = async (user) => {
    setTogglingId(user.id)
    try {
      await adminApi.updateUser(user.id, { is_active: !user.is_active })
      setUsers(us => us.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u))
    } catch { console.error('Failed to toggle user') }
    finally { setTogglingId(null) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this user?')) return
    setDeletingId(id)
    try {
      await adminApi.deleteUser(id)
      setUsers(us => us.map(u => u.id === id ? { ...u, is_active: false } : u))
    } catch { console.error('Failed to delete user') }
    finally { setDeletingId(null) }
  }

  const filtered = users.filter(u => {
    const matchSearch = !search || `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || (statusFilter === 'active' ? u.is_active : !u.is_active)
    return matchSearch && matchStatus
  })

  const stats = {
    total: users.length,
    active: users.filter(u => u.is_active).length,
    doctors: users.filter(u => u.role === 'doctor').length,
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 22 }}>
        {[
          { label: 'Total Users', value: stats.total, color: '#B8C1BE' },
          { label: 'Active Users', value: stats.active, color: '#10B981' },
          { label: 'Doctors', value: stats.doctors, color: '#FB3640' },
          { label: 'Inactive', value: stats.total - stats.active, color: '#F59E0B' },
        ].map(stat => (
          <div key={stat.label} style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 18px' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color, marginBottom: 3 }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: 'rgba(184,193,190,0.55)', fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters + Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(184,193,190,0.4)', pointerEvents: 'none' }} />
          <input className="input-field" style={{ paddingLeft: 30 }} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {ROLES.map(r => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
        <select className="input-field" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn-primary" onClick={() => { setEditUser(null); setModalOpen(true) }}>
            <Plus size={14} /> Add User
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={14} style={{ color: '#3B82F6' }} />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>Platform Users</span>
          <span style={{ marginLeft: 4, padding: '1px 8px', borderRadius: 10, background: 'rgba(59,130,246,0.1)', color: '#3B82F6', fontSize: 11, fontWeight: 700 }}>{filtered.length}</span>
        </div>

        {loading ? (
          <div style={{ padding: 48 }}><LoadingSpinner fullPage label="Loading users..." /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Specialty / NPI</th>
                <th>Status</th>
                <th>Last Active</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: user.is_active ? 'linear-gradient(135deg, #FB3640, #8B5CF6)' : 'rgba(184,193,190,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 700, color: user.is_active ? '#fff' : 'rgba(184,193,190,0.4)',
                      }}>
                        {getInitials(user.first_name, user.last_name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: user.is_active ? '#fff' : 'rgba(255,255,255,0.5)', marginBottom: 1 }}>
                          {user.role === 'doctor' ? 'Dr. ' : ''}{user.first_name} {user.last_name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><RoleBadge role={user.role} /></td>
                  <td>
                    <div style={{ fontSize: 13, color: '#B8C1BE' }}>{user.specialty || '—'}</div>
                    {user.npi_number && <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)', fontFamily: 'monospace', marginTop: 2 }}>NPI: {user.npi_number}</div>}
                  </td>
                  <td><StatusBadge status={user.is_active ? 'active' : 'inactive'} /></td>
                  <td style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.5)' }}>{formatRelativeTime(user.last_login)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => { setEditUser(user); setModalOpen(true) }}
                        title="Edit user"
                        style={{ padding: '5px 7px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, cursor: 'pointer', color: 'rgba(184,193,190,0.6)', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'rgba(184,193,190,0.6)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                      >
                        <Edit3 size={12} />
                      </button>
                      <button
                        onClick={() => handleToggle(user)}
                        disabled={togglingId === user.id}
                        title={user.is_active ? 'Deactivate' : 'Activate'}
                        style={{ padding: '5px 7px', background: user.is_active ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)', border: `1px solid ${user.is_active ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`, borderRadius: 6, cursor: 'pointer', color: user.is_active ? '#10B981' : '#F59E0B', display: 'flex', alignItems: 'center' }}
                      >
                        {togglingId === user.id ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : user.is_active ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={deletingId === user.id}
                        title="Deactivate user"
                        style={{ padding: '5px 7px', background: 'rgba(251,54,64,0.06)', border: '1px solid rgba(251,54,64,0.15)', borderRadius: 6, cursor: 'pointer', color: '#FB3640', display: 'flex', alignItems: 'center' }}
                      >
                        {deletingId === user.id ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Trash2 size={12} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <UserFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditUser(null) }}
        user={editUser}
        onSaved={fetchUsers}
      />
    </div>
  )
}
