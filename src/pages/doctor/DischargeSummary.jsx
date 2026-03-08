import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, FileOutput, Download, Lock, Edit3, Save,
  X, CheckCircle2, Loader2, AlertCircle, Sparkles,
  Pill, ClipboardList, CalendarCheck, RefreshCw, Plus, Trash2
} from 'lucide-react'
import { dischargeApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import AIProcessingIndicator from '../../components/ui/AIProcessingIndicator'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { mockDischarge } from '../../lib/mockData'
import { formatDate } from '../../lib/utils'

function EditableSection({ label, icon: Icon, color, value, editing, editValue, onEdit, onSave, onCancel, onChange, disabled }) {
  return (
    <div style={{ background: '#051E16', border: `1px solid ${editing ? `${color}35` : 'rgba(255,255,255,0.07)'}`, borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.2s' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: editing ? `${color}05` : 'transparent' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={14} style={{ color }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{label}</span>
        </div>
        {!disabled && !editing && (
          <button onClick={onEdit} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, cursor: 'pointer', fontSize: 11.5, color: 'rgba(184,193,190,0.6)', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(184,193,190,0.6)' }}>
            <Edit3 size={11} /> Edit
          </button>
        )}
        {editing && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onSave} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px', background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}><Save size={11} /> Save</button>
            <button onClick={onCancel} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'rgba(255,255,255,0.04)', color: 'rgba(184,193,190,0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}><X size={11} /></button>
          </div>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        {editing ? (
          <textarea value={editValue} onChange={e => onChange(e.target.value)} autoFocus style={{ width: '100%', minHeight: 100, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}30`, borderRadius: 8, color: '#fff', fontSize: 13.5, lineHeight: 1.75, fontFamily: 'Inter, sans-serif', resize: 'vertical', outline: 'none', boxShadow: `0 0 0 3px ${color}10` }} />
        ) : (
          <p style={{ fontSize: 13.5, color: '#B8C1BE', lineHeight: 1.75, whiteSpace: 'pre-wrap', margin: 0 }}>{value || '—'}</p>
        )}
      </div>
    </div>
  )
}

export default function DischargeSummary() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [discharge, setDischarge] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [polling, setPolling] = useState(false)
  const [error, setError] = useState('')
  const [editState, setEditState] = useState({})
  const [editValues, setEditValues] = useState({})
  const [overrides, setOverrides] = useState({})
  const [medications, setMedications] = useState([])

  const effectiveId = id || 'discharge-001'

  const fetchDischarge = async () => {
    try {
      const data = await dischargeApi.get(effectiveId)
      setDischarge(data)
      setMedications(data.medications || [])
      if (data.status === 'generating') setPolling(true)
      else setPolling(false)
    } catch {
      setDischarge(mockDischarge)
      setMedications(mockDischarge.medications || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDischarge() }, [effectiveId])
  useEffect(() => {
    if (!polling) return
    const t = setInterval(fetchDischarge, 4000)
    return () => clearInterval(t)
  }, [polling])

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const r = await dischargeApi.generate('enc-001')
      setPolling(true)
      setTimeout(fetchDischarge, 2000)
    } catch { setError('Failed to generate discharge summary.') }
    finally { setGenerating(false) }
  }

  const handleFinalize = async () => {
    setFinalizing(true)
    setError('')
    try {
      const result = await dischargeApi.finalize(effectiveId)
      setDischarge(d => ({ ...d, status: 'finalized', pdf_url: result.download_url }))
    } catch { setError('Failed to finalize. Please try again.') }
    finally { setFinalizing(false) }
  }

  const getValue = (key) => overrides[key] ?? discharge?.[key]
  const handleEdit = (key) => { setEditState(s => ({ ...s, [key]: true })); setEditValues(v => ({ ...v, [key]: getValue(key) || '' })) }
  const handleSave = (key) => { setOverrides(o => ({ ...o, [key]: editValues[key] })); setEditState(s => ({ ...s, [key]: false })) }
  const handleCancel = (key) => setEditState(s => ({ ...s, [key]: false }))

  if (loading) return <LoadingSpinner fullPage label="Loading discharge summary..." />

  const isFinalized = discharge?.status === 'finalized'
  const isGenerated = discharge?.status === 'generated'
  const isGenerating = discharge?.status === 'generating'

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
        <button className="btn-ghost" onClick={() => navigate('/notes')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={13} /> Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Discharge Summary</h2>
            {discharge && <StatusBadge status={discharge.status} size="md" />}
            {polling && <RefreshCw size={12} style={{ color: '#8B5CF6', animation: 'spin 1.5s linear infinite' }} />}
          </div>
          {discharge && <div style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.5)' }}>{discharge.patient_name} · {discharge.patient_mrn}</div>}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {!discharge || discharge.status === 'not_started' ? (
            <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
              {generating ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Generating...</> : <><Sparkles size={13} /> Generate Summary</>}
            </button>
          ) : isGenerated ? (
            <button className="btn-primary" onClick={handleFinalize} disabled={finalizing}>
              {finalizing ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Finalizing...</> : <><Lock size={13} /> Finalize & Generate PDF</>}
            </button>
          ) : isFinalized ? (
            <a href={discharge.pdf_url || '#'} download style={{ textDecoration: 'none' }}>
              <button className="btn-success" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Download size={13} /> Download PDF
              </button>
            </a>
          ) : null}
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '10px 14px', background: 'rgba(251,54,64,0.08)', border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, fontSize: 13, color: '#FB3640' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {isGenerating ? (
        <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 36, textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Generating discharge summary…</div>
          <div style={{ fontSize: 13, color: 'rgba(184,193,190,0.55)', marginBottom: 24 }}>AI is synthesizing encounter data, approved SOAP notes, and coding information</div>
          <div style={{ maxWidth: 440, margin: '0 auto' }}>
            <AIProcessingIndicator status="generating" />
          </div>
        </div>
      ) : discharge ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Patient header card */}
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {[
                  { label: 'Patient', value: discharge.patient_name },
                  { label: 'MRN', value: discharge.patient_mrn },
                  { label: 'Admission', value: formatDate(discharge.admission_date) },
                  { label: 'Discharge', value: formatDate(discharge.discharge_date) },
                ].map(f => (
                  <div key={f.label}>
                    <div style={{ fontSize: 10.5, color: 'rgba(184,193,190,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{f.label}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#fff' }}>{f.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <EditableSection label="Diagnosis Summary" icon={FileOutput} color="#FB3640"
              value={getValue('diagnosis_summary')} editing={!!editState.diagnosis_summary}
              editValue={editValues.diagnosis_summary || ''} onEdit={() => handleEdit('diagnosis_summary')}
              onSave={() => handleSave('diagnosis_summary')} onCancel={() => handleCancel('diagnosis_summary')}
              onChange={v => setEditValues(e => ({ ...e, diagnosis_summary: v }))} disabled={isFinalized}
            />

            {/* Medications Table */}
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Pill size={14} style={{ color: '#10B981' }} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Discharge Medications</span>
                </div>
                {!isFinalized && (
                  <button onClick={() => setMedications(m => [...m, { name: '', dose: '', frequency: '', route: 'Oral', instructions: '' }])}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 7, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                    <Plus size={12} /> Add
                  </button>
                )}
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medication</th>
                      <th>Dose</th>
                      <th>Frequency</th>
                      <th>Route</th>
                      <th>Instructions</th>
                      {!isFinalized && <th></th>}
                    </tr>
                  </thead>
                  <tbody>
                    {medications.map((med, i) => (
                      <tr key={i}>
                        <td><span style={{ fontWeight: 600, color: '#fff' }}>{med.name || <span style={{ color: 'rgba(184,193,190,0.3)' }}>—</span>}</span></td>
                        <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{med.dose}</td>
                        <td style={{ color: 'rgba(184,193,190,0.7)' }}>{med.frequency}</td>
                        <td><span style={{ padding: '2px 8px', borderRadius: 4, background: 'rgba(59,130,246,0.1)', color: '#3B82F6', fontSize: 11, fontWeight: 600 }}>{med.route}</span></td>
                        <td style={{ color: 'rgba(184,193,190,0.6)', fontSize: 12.5, maxWidth: 200 }}>{med.instructions}</td>
                        {!isFinalized && (
                          <td><button onClick={() => setMedications(m => m.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(251,54,64,0.5)', padding: 4 }}><Trash2 size={12} /></button></td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <EditableSection label="Follow-up Plan" icon={CalendarCheck} color="#3B82F6"
              value={getValue('follow_up_plan')} editing={!!editState.follow_up_plan}
              editValue={editValues.follow_up_plan || ''} onEdit={() => handleEdit('follow_up_plan')}
              onSave={() => handleSave('follow_up_plan')} onCancel={() => handleCancel('follow_up_plan')}
              onChange={v => setEditValues(e => ({ ...e, follow_up_plan: v }))} disabled={isFinalized}
            />

            <EditableSection label="Discharge Instructions" icon={ClipboardList} color="#F59E0B"
              value={getValue('discharge_instructions')} editing={!!editState.discharge_instructions}
              editValue={editValues.discharge_instructions || ''} onEdit={() => handleEdit('discharge_instructions')}
              onSave={() => handleSave('discharge_instructions')} onCancel={() => handleCancel('discharge_instructions')}
              onChange={v => setEditValues(e => ({ ...e, discharge_instructions: v }))} disabled={isFinalized}
            />
          </div>

          {/* Right sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isFinalized && (
              <div style={{ padding: '14px 16px', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, color: '#10B981', marginBottom: 6, fontSize: 13 }}>
                  <CheckCircle2 size={14} /> Finalized
                </div>
                <div style={{ fontSize: 12, color: 'rgba(16,185,129,0.7)' }}>Summary is locked and PDF is available for download.</div>
              </div>
            )}
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Summary Status</div>
              <AIProcessingIndicator status={isFinalized ? 'approved' : isGenerated ? 'review' : 'generating'} />
            </div>
            <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Document Info</div>
              {[
                { label: 'Status', value: discharge.status },
                { label: 'Medications', value: `${medications.length} items` },
                { label: 'ID', value: discharge.id },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>{row.label}</span>
                  <span style={{ fontSize: 11.5, color: '#fff', fontWeight: 500, textTransform: 'capitalize' }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <FileOutput size={40} style={{ color: 'rgba(184,193,190,0.2)', marginBottom: 14 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(184,193,190,0.5)', marginBottom: 6 }}>No discharge summary yet</div>
          <div style={{ fontSize: 13, color: 'rgba(184,193,190,0.3)', marginBottom: 20 }}>Approve a SOAP note and complete coding before generating</div>
          <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
            <Sparkles size={14} /> Generate Discharge Summary
          </button>
        </div>
      )}
    </div>
  )
}
