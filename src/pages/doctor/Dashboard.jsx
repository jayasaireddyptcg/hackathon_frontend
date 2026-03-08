import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileText, Code2, FileOutput, Shield, Calendar, Users,
  ArrowRight, TrendingUp, Clock, CheckCircle2, AlertTriangle,
  RefreshCw, ChevronRight
} from 'lucide-react'
import { dashboardApi, notesApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import AIProcessingIndicator from '../../components/ui/AIProcessingIndicator'
import { formatRelativeTime, truncate } from '../../lib/utils'
import { useAuth } from '../../context/AuthContext'

function OverviewCard({ icon: Icon, label, value, color, sublabel, onClick, urgent }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#0A2A1E' : '#051E16',
        border: `1px solid ${hovered ? 'rgba(255,255,255,0.12)' : urgent && value > 0 ? `${color}30` : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 14,
        padding: '20px 22px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.25)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {urgent && value > 0 && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          opacity: 0.6,
        }} />
      )}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: `${color}15`,
          border: `1px solid ${color}25`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={17} style={{ color }} />
        </div>
        {onClick && (
          <ChevronRight size={14} style={{
            color: hovered ? color : 'rgba(184,193,190,0.3)',
            transition: 'color 0.2s, transform 0.2s',
            transform: hovered ? 'translateX(2px)' : 'none',
          }} />
        )}
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: value > 0 && urgent ? color : '#fff', lineHeight: 1, marginBottom: 6 }}>
        {value}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 3 }}>{label}</div>
      {sublabel && <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.5)' }}>{sublabel}</div>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [overview, setOverview] = useState(null)
  const [recentNotes, setRecentNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const [ov, notes] = await Promise.all([
        dashboardApi.getOverview(),
        notesApi.list({ limit: 5 }),
      ])
      setOverview(ov)
      setRecentNotes(notes.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  if (loading) return <LoadingSpinner fullPage label="Loading dashboard..." />

  const now = new Date()
  const timeOfDay = now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Welcome Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 5, letterSpacing: '-0.4px' }}>
            Good {timeOfDay}, Dr. {user?.last_name}
          </h1>
          <p style={{ fontSize: 13.5, color: 'rgba(184,193,190,0.6)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · Here's your clinical overview
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            onClick={() => fetchData(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 14px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, cursor: 'pointer', color: 'rgba(184,193,190,0.7)',
              fontSize: 12.5, fontWeight: 500, transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(184,193,190,0.7)' }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button className="btn-primary" onClick={() => navigate('/notes')}>
            <FileText size={14} />
            New Note
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
          <OverviewCard
            icon={FileText} label="Pending SOAP Notes" value={overview.pending_soap_notes}
            color="#FB3640" sublabel="Awaiting your review" urgent onClick={() => navigate('/notes')}
          />
          <OverviewCard
            icon={Code2} label="Coding Review Required" value={overview.coding_review_required}
            color="#8B5CF6" sublabel="ICD/CPT suggestions ready" urgent onClick={() => navigate('/coding')}
          />
          <OverviewCard
            icon={FileOutput} label="Discharge Pending" value={overview.discharge_summaries_pending}
            color="#F59E0B" sublabel="Summaries to finalize" urgent onClick={() => navigate('/discharge')}
          />
          <OverviewCard
            icon={Shield} label="Prior Auth Pending" value={overview.prior_auth_requests_pending}
            color="#3B82F6" sublabel="Authorization requests" onClick={() => navigate('/prior-auth')}
          />
          <OverviewCard
            icon={Calendar} label="Today's Encounters" value={overview.today_encounters}
            color="#10B981" sublabel="Scheduled for today"
          />
          <OverviewCard
            icon={Users} label="Active Patients" value={overview.active_patients}
            color="#06B6D4" sublabel="Under your care"
          />
        </div>
      )}

      {/* Two-column lower section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16 }}>
        {/* Recent Notes */}
        <div style={{
          background: '#051E16',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 14,
          overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Recent Notes</div>
              <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.5)', marginTop: 1 }}>Latest clinical documentation activity</div>
            </div>
            <button
              onClick={() => navigate('/notes')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, color: '#FB3640',
                transition: 'opacity 0.15s',
              }}
            >
              View all <ArrowRight size={13} />
            </button>
          </div>
          <div>
            {recentNotes.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'rgba(184,193,190,0.4)', fontSize: 13 }}>
                No notes yet. Create your first SOAP note.
              </div>
            ) : (
              recentNotes.map((note, idx) => (
                <div
                  key={note.id}
                  onClick={() => navigate(`/notes/${note.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 20px',
                    borderBottom: idx < recentNotes.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: 'rgba(251,54,64,0.1)',
                    border: '1px solid rgba(251,54,64,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <FileText size={14} style={{ color: '#FB3640' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: '#fff' }}>{note.patient_name}</span>
                      <span style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)' }}>{note.patient_mrn}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(184,193,190,0.55)' }}>
                      {truncate(note.soap_assessment || note.soap_subjective || 'Processing…', 60)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
                    <StatusBadge status={note.status} />
                    <span style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)' }}>{formatRelativeTime(note.created_at)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* AI Status Panel */}
          <div style={{
            background: '#051E16',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: 20,
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 14 }}>AI Pipeline Status</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'AWS Transcribe Medical', status: 'online', latency: '420ms' },
                { label: 'Bedrock / Claude 3', status: 'online', latency: '1.2s' },
                { label: 'OpenSearch RAG', status: 'online', latency: '85ms' },
                { label: 'PDF Generation', status: 'online', latency: '320ms' },
              ].map(svc => (
                <div key={svc.label} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '9px 12px',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: 8,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: '#10B981',
                      boxShadow: '0 0 6px rgba(16,185,129,0.6)',
                      animation: 'pulse 2.5s infinite',
                    }} />
                    <span style={{ fontSize: 12, color: '#B8C1BE' }}>{svc.label}</span>
                  </div>
                  <span style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)', fontFamily: 'monospace' }}>{svc.latency}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{
            background: '#051E16',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: 20,
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 14 }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Upload Audio for SOAP Note', icon: FileText, to: '/notes', color: '#FB3640' },
                { label: 'Review Coding Suggestions', icon: Code2, to: '/coding', color: '#8B5CF6' },
                { label: 'Generate Discharge Summary', icon: FileOutput, to: '/discharge', color: '#F59E0B' },
                { label: 'Submit Prior Authorization', icon: Shield, to: '/prior-auth', color: '#3B82F6' },
              ].map(action => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.to)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px',
                    background: 'rgba(255,255,255,0.025)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 9, cursor: 'pointer',
                    color: '#B8C1BE', fontSize: 12.5, fontWeight: 500,
                    textAlign: 'left', width: '100%',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = `${action.color}10`
                    e.currentTarget.style.borderColor = `${action.color}30`
                    e.currentTarget.style.color = action.color
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.025)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                    e.currentTarget.style.color = '#B8C1BE'
                  }}
                >
                  <action.icon size={14} />
                  {action.label}
                  <ArrowRight size={12} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
