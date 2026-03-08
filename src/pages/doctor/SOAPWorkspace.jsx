import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, CheckCircle2, Edit3, Save, X, RefreshCw,
  ChevronDown, ChevronUp, FileText, Mic, User, Clock,
  Loader2, AlertCircle, Code2
} from 'lucide-react'
import { notesApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import AIProcessingIndicator from '../../components/ui/AIProcessingIndicator'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { formatDateTime } from '../../lib/utils'

const SOAP_FIELDS = [
  { key: 'soap_subjective', label: 'Subjective', color: '#3B82F6', description: 'Chief complaint and history of present illness' },
  { key: 'soap_objective', label: 'Objective', color: '#10B981', description: 'Vitals, physical exam, diagnostics' },
  { key: 'soap_assessment', label: 'Assessment', color: '#F59E0B', description: 'Clinical diagnoses and impressions' },
  { key: 'soap_plan', label: 'Plan', color: '#8B5CF6', description: 'Treatment plan and follow-up' },
]

function SOAPSection({ field, value, editing, editValue, onEdit, onSave, onCancel, onChange, disabled }) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div style={{
      background: '#051E16',
      border: `1px solid ${editing ? `${field.color}40` : 'rgba(255,255,255,0.07)'}`,
      borderRadius: 12,
      overflow: 'hidden',
      transition: 'border-color 0.2s',
      boxShadow: editing ? `0 0 0 2px ${field.color}15` : 'none',
    }}>
      {/* Section header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px',
          borderBottom: expanded ? '1px solid rgba(255,255,255,0.05)' : 'none',
          cursor: 'pointer',
          background: editing ? `${field.color}06` : 'transparent',
        }}
        onClick={() => !editing && setExpanded(e => !e)}
      >
        <div style={{
          width: 26, height: 26, borderRadius: 6,
          background: `${field.color}15`,
          border: `1px solid ${field.color}25`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 10, fontWeight: 800, color: field.color }}>
            {field.label[0]}
          </span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{field.label}</div>
          <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.45)' }}>{field.description}</div>
        </div>
        {!editing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!disabled && value && (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit() }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '4px 10px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 6, cursor: 'pointer',
                  fontSize: 11.5, color: 'rgba(184,193,190,0.6)',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(184,193,190,0.6)' }}
              >
                <Edit3 size={11} /> Edit
              </button>
            )}
            {expanded ? <ChevronUp size={14} style={{ color: 'rgba(184,193,190,0.3)' }} /> : <ChevronDown size={14} style={{ color: 'rgba(184,193,190,0.3)' }} />}
          </div>
        )}
        {editing && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={onSave}
              style={{
                display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px',
                background: 'rgba(16,185,129,0.12)', color: '#10B981',
                border: '1px solid rgba(16,185,129,0.3)', borderRadius: 6,
                cursor: 'pointer', fontSize: 12, fontWeight: 600,
              }}
            >
              <Save size={11} /> Save
            </button>
            <button
              onClick={onCancel}
              style={{
                display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px',
                background: 'rgba(255,255,255,0.04)', color: 'rgba(184,193,190,0.6)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6,
                cursor: 'pointer', fontSize: 12,
              }}
            >
              <X size={11} /> Cancel
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {expanded && (
        <div style={{ padding: '14px 16px' }}>
          {editing ? (
            <textarea
              value={editValue}
              onChange={e => onChange(e.target.value)}
              autoFocus
              style={{
                width: '100%', minHeight: 120, padding: '10px 12px',
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid ${field.color}30`,
                borderRadius: 8, color: '#fff',
                fontSize: 13.5, lineHeight: 1.7,
                fontFamily: 'Inter, sans-serif',
                resize: 'vertical', outline: 'none',
                boxShadow: `0 0 0 3px ${field.color}10`,
              }}
            />
          ) : value ? (
            <p style={{
              fontSize: 13.5, color: '#B8C1BE', lineHeight: 1.75,
              whiteSpace: 'pre-wrap', margin: 0,
            }}>
              {value}
            </p>
          ) : (
            <div style={{
              padding: '16px', textAlign: 'center',
              color: 'rgba(184,193,190,0.3)', fontSize: 13,
              fontStyle: 'italic',
            }}>
              AI is generating this section…
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function SOAPWorkspace() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState(false)
  const [editState, setEditState] = useState({})
  const [editValues, setEditValues] = useState({})
  const [overrides, setOverrides] = useState({})
  const [polling, setPolling] = useState(false)
  const [error, setError] = useState('')

  const fetchNote = async () => {
    try {
      const data = await notesApi.get(id)
      setNote(data)
      if (['pending', 'transcribing', 'generating'].includes(data?.status)) {
        setPolling(true)
      } else {
        setPolling(false)
      }
    } catch (err) {
      setError('Failed to load note.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNote() }, [id])

  useEffect(() => {
    if (!polling) return
    const interval = setInterval(fetchNote, 4000)
    return () => clearInterval(interval)
  }, [polling, id])

  const handleEdit = (key) => {
    setEditState(s => ({ ...s, [key]: true }))
    setEditValues(v => ({ ...v, [key]: overrides[key] ?? note[key] ?? '' }))
  }

  const handleSave = (key) => {
    setOverrides(o => ({ ...o, [key]: editValues[key] }))
    setEditState(s => ({ ...s, [key]: false }))
  }

  const handleCancel = (key) => {
    setEditState(s => ({ ...s, [key]: false }))
  }

  const handleApprove = async () => {
    setApproving(true)
    setError('')
    try {
      await notesApi.approve(id, overrides)
      setNote(n => ({ ...n, status: 'approved', ...overrides }))
    } catch (err) {
      setError('Failed to approve note. Please try again.')
    } finally {
      setApproving(false)
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading SOAP workspace..." />

  if (!note) return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <AlertCircle size={32} style={{ color: '#FB3640', marginBottom: 12 }} />
      <div style={{ color: '#B8C1BE' }}>Note not found</div>
    </div>
  )

  const isProcessing = ['pending', 'transcribing', 'generating'].includes(note.status)
  const isApproved = note.status === 'approved'
  const canApprove = note.status === 'review'

  const getValue = (key) => overrides[key] ?? note[key]

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Back + Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 22 }}>
        <button
          onClick={() => navigate('/notes')}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '7px 12px', cursor: 'pointer',
            color: 'rgba(184,193,190,0.7)', fontSize: 12.5, fontWeight: 500,
            transition: 'all 0.15s', flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fff' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(184,193,190,0.7)' }}
        >
          <ArrowLeft size={13} /> Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>{note.patient_name}</h2>
            <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)', fontFamily: 'monospace' }}>{note.patient_mrn}</span>
            <StatusBadge status={note.status} size="md" />
            {polling && <RefreshCw size={12} style={{ color: '#8B5CF6', animation: 'spin 1.5s linear infinite' }} />}
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'rgba(184,193,190,0.45)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {note.input_type === 'audio' ? <Mic size={11} /> : <FileText size={11} />}
              {note.input_type === 'audio' ? 'Audio upload' : 'Text dictation'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {formatDateTime(note.created_at)}
            </span>
            {note.approved_at && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#10B981' }}>
                <CheckCircle2 size={11} /> Approved {formatDateTime(note.approved_at)}
              </span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
          {canApprove && (
            <>
              <button
                className="btn-ghost"
                onClick={() => navigate(`/coding/enc-001`)}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Code2 size={13} /> View Coding
              </button>
              <button
                className="btn-success"
                onClick={handleApprove}
                disabled={approving}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                {approving
                  ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Approving...</>
                  : <><CheckCircle2 size={13} /> Approve Note</>
                }
              </button>
            </>
          )}
          {isApproved && (
            <button className="btn-ghost" onClick={() => navigate(`/coding/enc-001`)}>
              <Code2 size={13} /> Proceed to Coding
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
          padding: '10px 14px', background: 'rgba(251,54,64,0.08)',
          border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8,
          fontSize: 13, color: '#FB3640',
        }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
        {/* SOAP Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isProcessing ? (
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 28 }}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 6 }}>AI is generating your SOAP note</div>
                <div style={{ fontSize: 13, color: 'rgba(184,193,190,0.55)' }}>
                  This typically takes 30–90 seconds depending on audio length
                </div>
              </div>
              <AIProcessingIndicator status={note.status} />
              <div style={{ marginTop: 18, textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: 'rgba(184,193,190,0.4)' }}>
                  Auto-refreshing every 4 seconds · <span style={{ color: '#8B5CF6' }}>polling active</span>
                </div>
              </div>
            </div>
          ) : (
            SOAP_FIELDS.map(field => (
              <SOAPSection
                key={field.key}
                field={field}
                value={getValue(field.key)}
                editing={!!editState[field.key]}
                editValue={editValues[field.key] || ''}
                onEdit={() => handleEdit(field.key)}
                onSave={() => handleSave(field.key)}
                onCancel={() => handleCancel(field.key)}
                onChange={(val) => setEditValues(v => ({ ...v, [field.key]: val }))}
                disabled={isApproved}
              />
            ))
          )}
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* AI Status */}
          {!isProcessing && <AIProcessingIndicator status={note.status} />}

          {/* Patient Info */}
          <div style={{
            background: '#051E16',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 12, padding: 16,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <User size={13} style={{ color: '#FB3640' }} />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#fff' }}>Encounter Info</span>
            </div>
            {[
              { label: 'Patient', value: note.patient_name },
              { label: 'MRN', value: note.patient_mrn },
              { label: 'Encounter ID', value: note.encounter_id },
              { label: 'Input type', value: note.input_type },
              { label: 'Note ID', value: note.id },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>{row.label}</span>
                <span style={{ fontSize: 11.5, color: '#fff', fontWeight: 500, textAlign: 'right', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.value || '—'}</span>
              </div>
            ))}
          </div>

          {/* Edit Indicator */}
          {Object.keys(overrides).length > 0 && (
            <div style={{
              padding: '10px 14px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 10,
              fontSize: 12, color: '#F59E0B',
            }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Unsaved edits</div>
              <div style={{ color: 'rgba(245,158,11,0.7)' }}>
                You've edited {Object.keys(overrides).length} section(s). Click "Approve Note" to submit with your changes.
              </div>
            </div>
          )}

          {isApproved && (
            <div style={{
              padding: '12px 14px',
              background: 'rgba(16,185,129,0.08)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 10,
              fontSize: 12, color: '#10B981',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 4 }}>
                <CheckCircle2 size={13} /> Note Approved
              </div>
              <div style={{ color: 'rgba(16,185,129,0.7)' }}>
                This note is finalized. You can now proceed to coding review.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
