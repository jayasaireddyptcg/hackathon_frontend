import React, { useState, useEffect, useCallback } from 'react'
import { ScrollText, Search, Filter, ChevronLeft, ChevronRight, ExternalLink, Calendar } from 'lucide-react'
import { adminApi } from '../../api/index'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { formatDateTime, ACTION_COLORS } from '../../lib/utils'

const ACTION_TYPES = [
  'NOTE_APPROVED', 'NOTE_CREATED', 'NOTE_VIEWED',
  'CODING_SUBMITTED', 'DISCHARGE_FINALIZED',
  'PRIOR_AUTH_INITIATED', 'USER_CREATED', 'USER_DEACTIVATED', 'USER_UPDATED', 'LOGIN',
]

const RESOURCE_ICONS = {
  note: '📄',
  coding: '🔢',
  discharge: '📋',
  prior_auth: '🛡️',
  user: '👤',
}

function ActionBadge({ action }) {
  const color = ACTION_COLORS[action]?.color || '#B8C1BE'
  const label = action.replace(/_/g, ' ')
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 9px', borderRadius: 5,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.3px',
      background: `${color}12`,
      color,
      border: `1px solid ${color}25`,
      fontFamily: 'monospace',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const LIMIT = 10

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const result = await adminApi.getAuditLogs({
        action: actionFilter || undefined,
        page,
        limit: 50,
      })
      setLogs(result.data || [])
      setTotal(result.total || 0)
    } catch (err) {
      console.error('Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }, [actionFilter, page])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const filtered = logs.filter(log => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      log.actor_name?.toLowerCase().includes(q) ||
      log.action?.toLowerCase().includes(q) ||
      log.resource_type?.toLowerCase().includes(q) ||
      log.resource_id?.toLowerCase().includes(q)
    )
  })

  const paginated = filtered.slice((page - 1) * LIMIT, page * LIMIT)
  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT))

  const actionCounts = logs.reduce((acc, l) => {
    acc[l.action] = (acc[l.action] || 0) + 1
    return acc
  }, {})

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 22 }}>
        {[
          { label: 'Total Events', value: total || logs.length, color: '#B8C1BE' },
          { label: 'Today\'s Events', value: logs.filter(l => new Date(l.occurred_at) > new Date(Date.now() - 86400000)).length, color: '#3B82F6' },
          { label: 'Unique Actors', value: new Set(logs.map(l => l.actor_id)).size, color: '#8B5CF6' },
          { label: 'Action Types', value: Object.keys(actionCounts).length, color: '#10B981' },
        ].map(stat => (
          <div key={stat.label} style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 18px' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color, marginBottom: 3 }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: 'rgba(184,193,190,0.55)', fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(184,193,190,0.4)', pointerEvents: 'none' }} />
          <input className="input-field" style={{ paddingLeft: 30 }} placeholder="Search by actor, action, resource..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select className="input-field" style={{ width: 220 }} value={actionFilter} onChange={e => { setActionFilter(e.target.value); setPage(1) }}>
          <option value="">All Actions</option>
          {ACTION_TYPES.map(a => (
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 14px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 8, cursor: 'pointer',
          color: 'rgba(184,193,190,0.6)', fontSize: 12.5, fontWeight: 500,
        }}>
          <Calendar size={13} /> Last 30 days
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ScrollText size={14} style={{ color: '#8B5CF6' }} />
            <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>Audit Event Log</span>
            <span style={{ marginLeft: 4, padding: '1px 8px', borderRadius: 10, background: 'rgba(139,92,246,0.1)', color: '#8B5CF6', fontSize: 11, fontWeight: 700 }}>{filtered.length}</span>
          </div>
          <span style={{ fontSize: 12, color: 'rgba(184,193,190,0.4)' }}>
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 48 }}><LoadingSpinner fullPage label="Loading audit logs..." /></div>
        ) : paginated.length === 0 ? (
          <div style={{ padding: 56, textAlign: 'center' }}>
            <ScrollText size={32} style={{ color: 'rgba(184,193,190,0.2)', margin: '0 auto 12px', display: 'block' }} />
            <div style={{ fontSize: 14, color: 'rgba(184,193,190,0.4)' }}>No audit events match your filters</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>IP Address</th>
                  <th>Request ID</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(log => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: 12.5, color: '#fff', fontWeight: 500 }}>
                        {new Date(log.occurred_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)' }}>
                        {new Date(log.occurred_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff', fontSize: 13 }}>{log.actor_name}</div>
                      <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)', textTransform: 'capitalize' }}>{log.actor_role}</div>
                    </td>
                    <td>
                      <ActionBadge action={log.action} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 14 }}>{RESOURCE_ICONS[log.resource_type] || '📄'}</span>
                        <div>
                          <div style={{ fontSize: 12.5, color: '#fff', textTransform: 'capitalize' }}>{log.resource_type}</div>
                          <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)', fontFamily: 'monospace' }}>
                            {log.resource_id?.slice(0, 16)}…
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, color: 'rgba(184,193,190,0.55)', fontFamily: 'monospace' }}>{log.ip_address}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.35)', fontFamily: 'monospace' }}>
                        {log.request_id ? log.request_id.slice(0, 12) + '…' : log.id?.slice(0, 12) + '…'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 7, cursor: page === 1 ? 'not-allowed' : 'pointer', color: page === 1 ? 'rgba(184,193,190,0.25)' : 'rgba(184,193,190,0.7)', fontSize: 12.5, transition: 'all 0.15s' }}
            >
              <ChevronLeft size={13} /> Prev
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = page <= 3 ? i + 1 : page + i - 2
              if (p < 1 || p > totalPages) return null
              return (
                <button key={p} onClick={() => setPage(p)}
                  style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: p === page ? '#FB3640' : 'rgba(255,255,255,0.04)', border: `1px solid ${p === page ? '#FB3640' : 'rgba(255,255,255,0.08)'}`, borderRadius: 7, cursor: 'pointer', color: p === page ? '#fff' : 'rgba(184,193,190,0.7)', fontSize: 12.5, fontWeight: p === page ? 700 : 400, transition: 'all 0.15s' }}>
                  {p}
                </button>
              )
            })}

            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 7, cursor: page === totalPages ? 'not-allowed' : 'pointer', color: page === totalPages ? 'rgba(184,193,190,0.25)' : 'rgba(184,193,190,0.7)', fontSize: 12.5, transition: 'all 0.15s' }}
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
