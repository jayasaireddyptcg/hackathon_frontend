import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Shield, Download, Send, Loader2, AlertCircle,
  Sparkles, RefreshCw, CheckCircle2, Lock, Building2,
  Stethoscope, FileText, ChevronRight
} from 'lucide-react'
import { priorAuthApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import AIProcessingIndicator from '../../components/ui/AIProcessingIndicator'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { mockPriorAuth } from '../../lib/mockData'

const PAYERS = ['Aetna', 'United Healthcare', 'Blue Cross Blue Shield', 'Cigna', 'Humana', 'Medicare', 'Medicaid', 'Anthem', 'Kaiser Permanente']

function RequestForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    encounter_id: 'enc-001',
    procedure_code: '',
    procedure_description: '',
    payer_name: '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <Shield size={15} style={{ color: '#3B82F6' }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>New Prior Authorization Request</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label className="form-label">Encounter ID</label>
          <input className="input-field" value={form.encounter_id} onChange={e => set('encounter_id', e.target.value)} placeholder="enc-uuid" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 12 }}>
          <div>
            <label className="form-label">Procedure Code</label>
            <input className="input-field" value={form.procedure_code} onChange={e => set('procedure_code', e.target.value)} placeholder="e.g. 70553" style={{ fontFamily: 'monospace' }} />
          </div>
          <div>
            <label className="form-label">Procedure Description</label>
            <input className="input-field" value={form.procedure_description} onChange={e => set('procedure_description', e.target.value)} placeholder="e.g. MRI Brain with and without contrast" />
          </div>
        </div>
        <div>
          <label className="form-label">Insurance Payer</label>
          <select className="input-field" value={form.payer_name} onChange={e => set('payer_name', e.target.value)}>
            <option value="">Select payer…</option>
            {PAYERS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div style={{ padding: '10px 14px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 8, fontSize: 12.5, color: 'rgba(184,193,190,0.7)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Sparkles size={12} style={{ color: '#3B82F6' }} />
            <span style={{ fontWeight: 600, color: '#3B82F6' }}>AI will automatically:</span>
          </div>
          <ul style={{ paddingLeft: 16, margin: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <li>Retrieve payer-specific authorization requirements via RAG</li>
            <li>Generate a clinical justification letter from approved SOAP notes</li>
            <li>Include supporting diagnoses and urgency assessment</li>
          </ul>
        </div>

        <button
          className="btn-primary"
          onClick={() => onSubmit(form)}
          disabled={loading || !form.procedure_code || !form.payer_name}
          style={{ marginTop: 4 }}
        >
          {loading
            ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Initiating...</>
            : <><Sparkles size={13} /> Generate Authorization Letter</>
          }
        </button>
      </div>
    </div>
  )
}

function LetterViewer({ auth, onFinalize, finalizing }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Letter Preview */}
      <div style={{
        background: '#051E16',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 14,
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(59,130,246,0.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={14} style={{ color: '#3B82F6' }} />
            <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>AI-Generated Authorization Letter</span>
            <StatusBadge status={auth.status} size="md" />
          </div>
          {auth.status === 'finalized' && (
            <a href={auth.pdf_url || '#'} download style={{ textDecoration: 'none' }}>
              <button className="btn-success" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Download size={13} /> Download PDF
              </button>
            </a>
          )}
        </div>

        {/* Letter content */}
        <div style={{ padding: '24px 28px' }}>
          {/* Letter Header */}
          <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(184,193,190,0.5)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 4 }}>
              Prior Authorization Request
            </div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <div>
                <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>Payer: </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{auth.payer_name}</span>
              </div>
              <div>
                <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>Procedure: </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', fontFamily: 'monospace' }}>{auth.procedure_code}</span>
                <span style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.65)', marginLeft: 6 }}>— {auth.procedure_description}</span>
              </div>
            </div>
          </div>

          {/* Sections */}
          {[
            { label: 'Medical Justification', icon: Stethoscope, color: '#3B82F6', content: auth.medical_justification },
            { label: 'Clinical Urgency', icon: AlertCircle, color: '#F59E0B', content: auth.clinical_urgency },
          ].map(section => (
            <div key={section.label} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                <section.icon size={13} style={{ color: section.color }} />
                <span style={{ fontSize: 12.5, fontWeight: 700, color: section.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {section.label}
                </span>
              </div>
              <p style={{ fontSize: 13.5, color: '#B8C1BE', lineHeight: 1.75, margin: 0, paddingLeft: 2 }}>
                {section.content}
              </p>
            </div>
          ))}

          {/* Supporting Diagnoses */}
          {auth.supporting_diagnoses?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                <Shield size={13} style={{ color: '#10B981' }} />
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Supporting Diagnoses
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {auth.supporting_diagnoses.map((dx, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 7 }}>
                    <CheckCircle2 size={12} style={{ color: '#10B981', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#B8C1BE' }}>{dx}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {auth.status === 'generated' && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn-ghost">Request Revision</button>
            <button className="btn-primary" onClick={onFinalize} disabled={finalizing}>
              {finalizing
                ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Finalizing...</>
                : <><Lock size={13} /> Finalize & Generate PDF</>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PriorAuth() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [auth, setAuth] = useState(null)
  const [loading, setLoading] = useState(false)
  const [initiating, setInitiating] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [polling, setPolling] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(!id)

  const effectiveId = id || 'pa-001'

  const fetchAuth = async () => {
    try {
      const data = await priorAuthApi.get(effectiveId)
      setAuth(data)
      if (data.status === 'generating') setPolling(true)
      else { setPolling(false); setShowForm(false) }
    } catch {
      setAuth(mockPriorAuth)
      setShowForm(false)
    }
  }

  useEffect(() => { if (id) { setLoading(true); fetchAuth().finally(() => setLoading(false)) } }, [id])
  useEffect(() => {
    if (!polling) return
    const t = setInterval(fetchAuth, 4000)
    return () => clearInterval(t)
  }, [polling])

  const handleInitiate = async (form) => {
    setInitiating(true)
    setError('')
    try {
      await priorAuthApi.initiate(form)
      setPolling(true)
      setShowForm(false)
      setTimeout(fetchAuth, 2000)
    } catch { setError('Failed to initiate prior auth. Please try again.') }
    finally { setInitiating(false) }
  }

  const handleFinalize = async () => {
    setFinalizing(true)
    try {
      const result = await priorAuthApi.finalize(effectiveId)
      setAuth(a => ({ ...a, status: 'finalized', pdf_url: '#' }))
    } catch { setError('Failed to finalize.') }
    finally { setFinalizing(false) }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading prior authorization..." />

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
        <button className="btn-ghost" onClick={() => navigate('/notes')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={13} /> Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Prior Authorization</h2>
            {auth && <StatusBadge status={auth.status} size="md" />}
            {polling && <RefreshCw size={12} style={{ color: '#8B5CF6', animation: 'spin 1.5s linear infinite' }} />}
          </div>
          {auth && <div style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.5)' }}>{auth.payer_name} · {auth.procedure_code}</div>}
        </div>
        {auth && !showForm && (
          <button className="btn-ghost" onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={13} /> New Request
          </button>
        )}
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '10px 14px', background: 'rgba(251,54,64,0.08)', border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, fontSize: 13, color: '#FB3640' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {polling ? (
        <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 36, textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Generating authorization letter…</div>
          <div style={{ fontSize: 13, color: 'rgba(184,193,190,0.55)', marginBottom: 24 }}>
            AI is analyzing payer policy requirements and generating your clinical justification
          </div>
          <div style={{ maxWidth: 440, margin: '0 auto' }}>
            <AIProcessingIndicator status="generating" />
          </div>
        </div>
      ) : showForm ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
          <RequestForm onSubmit={handleInitiate} loading={initiating} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff', marginBottom: 12 }}>How it works</div>
              {[
                { step: '1', text: 'Enter procedure code and payer', color: '#3B82F6' },
                { step: '2', text: 'AI retrieves payer-specific policy requirements', color: '#8B5CF6' },
                { step: '3', text: 'Clinical letter generated from SOAP notes', color: '#F59E0B' },
                { step: '4', text: 'Review and download PDF for submission', color: '#10B981' },
              ].map(s => (
                <div key={s.step} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: `${s.color}15`, border: `1px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: s.color, flexShrink: 0 }}>{s.step}</div>
                  <span style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.65)' }}>{s.text}</span>
                </div>
              ))}
            </div>
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff', marginBottom: 10 }}>Supported Payers</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PAYERS.map(p => (
                  <span key={p} style={{ padding: '3px 9px', borderRadius: 20, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', fontSize: 11, color: 'rgba(184,193,190,0.55)' }}>{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : auth ? (
        <LetterViewer auth={auth} onFinalize={handleFinalize} finalizing={finalizing} />
      ) : (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Shield size={40} style={{ color: 'rgba(184,193,190,0.2)', marginBottom: 14 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(184,193,190,0.5)', marginBottom: 20 }}>No prior authorization requests</div>
          <button className="btn-primary" onClick={() => setShowForm(true)}><Shield size={14} /> Create New Request</button>
        </div>
      )}
    </div>
  )
}
