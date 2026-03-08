import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Code2, CheckCircle2, Edit3, Trash2, Plus,
  Loader2, AlertCircle, Send, Sparkles, Info, X, Save
} from 'lucide-react'
import { codingApi } from '../../api/index'
import ConfidenceBar from '../../components/ui/ConfidenceBar'
import StatusBadge from '../../components/ui/StatusBadge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { getConfidenceColor } from '../../lib/utils'

function CodeRow({ code, type, onAccept, onEdit, onRemove, accepted, editing, editData, onEditChange, onEditSave, onEditCancel }) {
  const confidenceColor = getConfidenceColor(code.confidence)

  if (editing) {
    return (
      <tr>
        <td colSpan={5}>
          <div style={{
            padding: '12px 16px', background: 'rgba(251,54,64,0.04)',
            border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, margin: '4px 0',
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 10, alignItems: 'end' }}>
              <div>
                <label className="form-label">Code</label>
                <input className="input-field" value={editData.code} onChange={e => onEditChange('code', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Description</label>
                <input className="input-field" value={editData.description} onChange={e => onEditChange('description', e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={onEditSave} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 7, cursor: 'pointer', fontSize: 12.5, fontWeight: 600 }}>
                  <Save size={12} /> Save
                </button>
                <button onClick={onEditCancel} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 12px', background: 'rgba(255,255,255,0.04)', color: 'rgba(184,193,190,0.7)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 7, cursor: 'pointer', fontSize: 12.5 }}>
                  <X size={12} />
                </button>
              </div>
            </div>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <tr style={{ opacity: accepted ? 1 : 0.7 }}>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontFamily: 'monospace', fontWeight: 700, fontSize: 13.5,
            color: type === 'icd' ? '#3B82F6' : '#8B5CF6',
            background: type === 'icd' ? 'rgba(59,130,246,0.1)' : 'rgba(139,92,246,0.1)',
            padding: '2px 8px', borderRadius: 5,
          }}>{code.code}</span>
          {accepted && <CheckCircle2 size={13} style={{ color: '#10B981' }} />}
        </div>
      </td>
      <td style={{ maxWidth: 280 }}>
        <div style={{ fontSize: 13, color: '#fff', fontWeight: 500, marginBottom: 2 }}>{code.description}</div>
        {code.rationale && (
          <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)', display: 'flex', alignItems: 'flex-start', gap: 4 }}>
            <Info size={10} style={{ marginTop: 1, flexShrink: 0 }} />
            {code.rationale}
          </div>
        )}
      </td>
      <td style={{ width: 160 }}>
        <ConfidenceBar score={code.confidence} />
      </td>
      <td>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: confidenceColor }}>{Math.round(code.confidence * 100)}%</span>
      </td>
      <td>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
          {!accepted ? (
            <button onClick={onAccept} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 6, cursor: 'pointer', fontSize: 11.5, fontWeight: 600 }}>
              <CheckCircle2 size={11} /> Accept
            </button>
          ) : (
            <span style={{ fontSize: 11.5, color: '#10B981', fontWeight: 600, padding: '5px 8px' }}>Accepted</span>
          )}
          <button onClick={onEdit} title="Edit" style={{ padding: '5px 7px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, cursor: 'pointer', color: 'rgba(184,193,190,0.5)', display: 'flex', alignItems: 'center' }}>
            <Edit3 size={11} />
          </button>
          <button onClick={onRemove} title="Remove" style={{ padding: '5px 7px', background: 'rgba(251,54,64,0.06)', border: '1px solid rgba(251,54,64,0.15)', borderRadius: 6, cursor: 'pointer', color: '#FB3640', display: 'flex', alignItems: 'center' }}>
            <Trash2 size={11} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function CodeTable({ title, codes, type, accepted, editing, onAccept, onEdit, onRemove, onEditChange, onEditSave, onEditCancel, onAddNew }) {
  const color = type === 'icd' ? '#3B82F6' : '#8B5CF6'
  return (
    <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{title}</span>
          <span style={{
            padding: '1px 8px', borderRadius: 10,
            background: `${color}15`, color, fontSize: 11, fontWeight: 700,
          }}>{codes.length}</span>
        </div>
        <button onClick={onAddNew} style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '5px 12px', background: `${color}10`,
          color, border: `1px solid ${color}25`, borderRadius: 7,
          cursor: 'pointer', fontSize: 12, fontWeight: 600,
        }}>
          <Plus size={12} /> Add Code
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 130 }}>Code</th>
              <th>Description & AI Rationale</th>
              <th style={{ width: 160 }}>Confidence</th>
              <th style={{ width: 60 }}>Score</th>
              <th style={{ width: 180, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {codes.map((code, idx) => (
              <CodeRow
                key={`${code.code}-${idx}`}
                code={code} type={type}
                accepted={accepted.has(idx)}
                editing={editing === idx}
                editData={code}
                onAccept={() => onAccept(idx)}
                onEdit={() => onEdit(idx)}
                onRemove={() => onRemove(idx)}
                onEditChange={(field, val) => onEditChange(idx, field, val)}
                onEditSave={() => onEditSave(idx)}
                onEditCancel={onEditCancel}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function CodingReview() {
  const { encounterId } = useParams()
  const navigate = useNavigate()
  const effectiveId = encounterId || 'enc-001'

  const [coding, setCoding] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const [icdCodes, setIcdCodes] = useState([])
  const [cptCodes, setCptCodes] = useState([])
  const [acceptedIcd, setAcceptedIcd] = useState(new Set())
  const [acceptedCpt, setAcceptedCpt] = useState(new Set())
  const [editingIcd, setEditingIcd] = useState(null)
  const [editingCpt, setEditingCpt] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await codingApi.get(effectiveId)
        setCoding(data)
        setIcdCodes(data.icd_codes || [])
        setCptCodes(data.cpt_codes || [])
        const allIcd = new Set((data.icd_codes || []).map((_, i) => i))
        const allCpt = new Set((data.cpt_codes || []).map((_, i) => i))
        setAcceptedIcd(allIcd)
        setAcceptedCpt(allCpt)
      } catch (err) {
        setError('Failed to load coding suggestions.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [effectiveId])

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const finalIcd = icdCodes.filter((_, i) => acceptedIcd.has(i))
      const finalCpt = cptCodes.filter((_, i) => acceptedCpt.has(i))
      await codingApi.submit(effectiveId, { icd_codes: finalIcd, cpt_codes: finalCpt })
      setSubmitted(true)
    } catch (err) {
      setError('Failed to submit codes. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const addCode = (type) => {
    const newCode = { code: '', description: '', confidence: 1.0, rationale: 'Manually added' }
    if (type === 'icd') {
      const idx = icdCodes.length
      setIcdCodes(c => [...c, newCode])
      setAcceptedIcd(s => new Set([...s, idx]))
      setEditingIcd(idx)
    } else {
      const idx = cptCodes.length
      setCptCodes(c => [...c, newCode])
      setAcceptedCpt(s => new Set([...s, idx]))
      setEditingCpt(idx)
    }
  }

  const updateCode = (type, idx, field, val) => {
    if (type === 'icd') setIcdCodes(c => c.map((x, i) => i === idx ? { ...x, [field]: val } : x))
    else setCptCodes(c => c.map((x, i) => i === idx ? { ...x, [field]: val } : x))
  }

  if (loading) return <LoadingSpinner fullPage label="Loading coding suggestions..." />

  if (submitted) return (
    <div style={{ maxWidth: 600, margin: '80px auto', textAlign: 'center' }}>
      <div style={{
        width: 64, height: 64, borderRadius: '50%',
        background: 'rgba(16,185,129,0.12)',
        border: '2px solid rgba(16,185,129,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px',
      }}>
        <CheckCircle2 size={28} style={{ color: '#10B981' }} />
      </div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 8 }}>Codes Submitted</h2>
      <p style={{ color: 'rgba(184,193,190,0.6)', fontSize: 14, marginBottom: 28 }}>
        Your coding has been submitted for billing. The encounter is now ready for discharge summary.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="btn-ghost" onClick={() => navigate('/notes')}>Back to Notes</button>
        <button className="btn-primary" onClick={() => navigate('/discharge')}>Generate Discharge</button>
      </div>
    </div>
  )

  const acceptedIcdCount = acceptedIcd.size
  const acceptedCptCount = acceptedCpt.size

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
        <button className="btn-ghost" onClick={() => navigate('/notes')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={13} /> Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Coding Review</h2>
            {coding && <StatusBadge status={coding.status} size="md" />}
          </div>
          <div style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.5)' }}>Encounter: {effectiveId}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            padding: '8px 14px', borderRadius: 8,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
            fontSize: 12.5, color: '#B8C1BE',
          }}>
            <span style={{ color: '#10B981', fontWeight: 700 }}>{acceptedIcdCount + acceptedCptCount}</span> codes accepted
          </div>
          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={submitting || (acceptedIcdCount === 0 && acceptedCptCount === 0)}
          >
            {submitting
              ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</>
              : <><Send size={13} /> Submit to Billing</>
            }
          </button>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '10px 14px', background: 'rgba(251,54,64,0.08)', border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, fontSize: 13, color: '#FB3640' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* AI Badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20,
        padding: '12px 16px', borderRadius: 10,
        background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)',
      }}>
        <Sparkles size={15} style={{ color: '#8B5CF6' }} />
        <span style={{ fontSize: 13, color: 'rgba(184,193,190,0.8)' }}>
          AI suggestions generated from approved SOAP note via RAG-augmented ICD/CPT context retrieval
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 11.5, fontWeight: 600, color: '#8B5CF6' }}>
          Powered by Bedrock / Claude 3
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <CodeTable
          title="ICD-10 Diagnosis Codes"
          codes={icdCodes}
          type="icd"
          accepted={acceptedIcd}
          editing={editingIcd}
          onAccept={idx => setAcceptedIcd(s => { const n = new Set(s); n.has(idx) ? n.delete(idx) : n.add(idx); return n })}
          onEdit={idx => { setEditingIcd(idx); setEditingCpt(null) }}
          onRemove={idx => { setIcdCodes(c => c.filter((_, i) => i !== idx)); setAcceptedIcd(s => { const n = new Set([...s].filter(i => i !== idx).map(i => i > idx ? i - 1 : i)); return n }) }}
          onEditChange={(idx, field, val) => updateCode('icd', idx, field, val)}
          onEditSave={() => setEditingIcd(null)}
          onEditCancel={() => setEditingIcd(null)}
          onAddNew={() => addCode('icd')}
        />

        <CodeTable
          title="CPT Procedure Codes"
          codes={cptCodes}
          type="cpt"
          accepted={acceptedCpt}
          editing={editingCpt}
          onAccept={idx => setAcceptedCpt(s => { const n = new Set(s); n.has(idx) ? n.delete(idx) : n.add(idx); return n })}
          onEdit={idx => { setEditingCpt(idx); setEditingIcd(null) }}
          onRemove={idx => { setCptCodes(c => c.filter((_, i) => i !== idx)); setAcceptedCpt(s => { const n = new Set([...s].filter(i => i !== idx).map(i => i > idx ? i - 1 : i)); return n }) }}
          onEditChange={(idx, field, val) => updateCode('cpt', idx, field, val)}
          onEditSave={() => setEditingCpt(null)}
          onEditCancel={() => setEditingCpt(null)}
          onAddNew={() => addCode('cpt')}
        />
      </div>
    </div>
  )
}
