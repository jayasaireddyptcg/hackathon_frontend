import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileText, Plus, Search, Mic, Type, Filter,
  ChevronRight, Upload, X, AlertCircle, Loader2
} from 'lucide-react'
import { notesApi } from '../../api/index'
import StatusBadge from '../../components/ui/StatusBadge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Modal from '../../components/ui/Modal'
import { formatRelativeTime, truncate } from '../../lib/utils'

function NewNoteModal({ open, onClose, onCreated }) {
  const [inputType, setInputType] = useState('audio')
  const [textContent, setTextContent] = useState('')
  const [encounterId, setEncounterId] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = (file) => {
    if (!file) return
    const allowed = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/webm', 'video/mp4', 'video/webm']
    if (!allowed.includes(file.type)) { setError('Unsupported file type. Use MP3, WAV, MP4, or WEBM.'); return }
    if (file.size > 50 * 1024 * 1024) { setError('File size exceeds 50MB limit.'); return }
    setError('')
    setSelectedFile(file)
  }

  const handleSubmit = async () => {
    if (!encounterId.trim()) { setError('Encounter ID is required.'); return }
    if (inputType === 'audio' && !selectedFile) { setError('Please select an audio file.'); return }
    if (inputType === 'text' && !textContent.trim()) { setError('Please enter dictation text.'); return }
    setLoading(true)
    try {
      const payload = { encounter_id: encounterId, input_type: inputType }
      if (inputType === 'text') payload.text_content = textContent
      const result = await notesApi.create(payload)
      onCreated(result)
      onClose()
    } catch (err) {
      setError('Failed to create note. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create New SOAP Note" width={540}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <label className="form-label">Encounter ID</label>
          <input
            className="input-field"
            placeholder="e.g. enc-abc123"
            value={encounterId}
            onChange={e => setEncounterId(e.target.value)}
          />
        </div>

        <div>
          <label className="form-label">Input Type</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { val: 'audio', icon: Mic, label: 'Audio Recording' },
              { val: 'text', icon: Type, label: 'Text Dictation' },
            ].map(opt => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setInputType(opt.val)}
                style={{
                  flex: 1, padding: '10px 14px',
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: inputType === opt.val ? 'rgba(251,54,64,0.1)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${inputType === opt.val ? 'rgba(251,54,64,0.35)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: 9, cursor: 'pointer',
                  color: inputType === opt.val ? '#FB3640' : 'rgba(184,193,190,0.6)',
                  fontSize: 13, fontWeight: 600,
                  transition: 'all 0.15s',
                }}
              >
                <opt.icon size={14} />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {inputType === 'audio' ? (
          <div>
            <label className="form-label">Audio File</label>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
              onClick={() => document.getElementById('audio-input').click()}
              style={{
                border: `2px dashed ${dragOver ? 'rgba(251,54,64,0.5)' : selectedFile ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 12,
                padding: '28px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragOver ? 'rgba(251,54,64,0.04)' : 'rgba(255,255,255,0.02)',
                transition: 'all 0.15s',
              }}
            >
              <input id="audio-input" type="file" accept="audio/*,video/mp4,video/webm" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
              {selectedFile ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <Mic size={18} style={{ color: '#10B981' }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#10B981' }}>{selectedFile.name}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.5)' }}>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                  </div>
                  <button type="button" onClick={e => { e.stopPropagation(); setSelectedFile(null) }} style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(184,193,190,0.4)' }}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <Upload size={24} style={{ color: 'rgba(184,193,190,0.3)', marginBottom: 8 }} />
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(184,193,190,0.6)', marginBottom: 4 }}>
                    Drop audio file here or click to browse
                  </div>
                  <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.35)' }}>MP3, WAV, MP4, WEBM · max 50MB</div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div>
            <label className="form-label">Dictation Text</label>
            <textarea
              className="input-field"
              placeholder="Enter your clinical dictation here..."
              value={textContent}
              onChange={e => setTextContent(e.target.value)}
              style={{ minHeight: 120, resize: 'vertical' }}
            />
          </div>
        )}

        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px',
            background: 'rgba(251,54,64,0.08)', border: '1px solid rgba(251,54,64,0.2)',
            borderRadius: 8, fontSize: 12.5, color: '#FB3640',
          }}>
            <AlertCircle size={13} /> {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ flex: 2 }}>
            {loading ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</> : 'Submit Note for Processing'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function NotesList() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showNew, setShowNew] = useState(false)

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    try {
      const result = await notesApi.list({ status: statusFilter || undefined })
      setNotes(result.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  const filtered = notes.filter(n =>
    !search || n.patient_name?.toLowerCase().includes(search.toLowerCase()) || n.patient_mrn?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(184,193,190,0.4)', pointerEvents: 'none' }} />
          <input
            className="input-field"
            style={{ paddingLeft: 30 }}
            placeholder="Search by patient name or MRN..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field"
          style={{ width: 180 }}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="transcribing">Transcribing</option>
          <option value="generating">Generating</option>
          <option value="review">Review</option>
          <option value="approved">Approved</option>
          <option value="failed">Failed</option>
        </select>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn-primary" onClick={() => setShowNew(true)}>
            <Plus size={14} /> New SOAP Note
          </button>
        </div>
      </div>

      {/* Notes Table */}
      <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={14} style={{ color: '#FB3640' }} />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>SOAP Notes</span>
          <span style={{
            marginLeft: 4, padding: '1px 8px', borderRadius: 10,
            background: 'rgba(251,54,64,0.1)', color: '#FB3640',
            fontSize: 11, fontWeight: 700,
          }}>{filtered.length}</span>
        </div>

        {loading ? (
          <div style={{ padding: 48 }}><LoadingSpinner fullPage label="Loading notes..." /></div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 56, textAlign: 'center' }}>
            <FileText size={36} style={{ color: 'rgba(184,193,190,0.2)', marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: 'rgba(184,193,190,0.5)', marginBottom: 6 }}>No notes found</div>
            <div style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.3)' }}>
              {search ? 'Try a different search term' : 'Create your first SOAP note to get started'}
            </div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Status</th>
                <th>Input</th>
                <th>Assessment Preview</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(note => (
                <tr key={note.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/notes/${note.id}`)}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#fff', marginBottom: 2 }}>{note.patient_name}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.5)' }}>{note.patient_mrn}</div>
                  </td>
                  <td><StatusBadge status={note.status} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {note.input_type === 'audio' ? <Mic size={12} style={{ color: '#8B5CF6' }} /> : <Type size={12} style={{ color: '#3B82F6' }} />}
                      <span style={{ fontSize: 12, color: 'rgba(184,193,190,0.6)', textTransform: 'capitalize' }}>{note.input_type}</span>
                    </div>
                  </td>
                  <td style={{ maxWidth: 280 }}>
                    <span style={{ fontSize: 12.5, color: 'rgba(184,193,190,0.6)' }}>
                      {truncate(note.soap_assessment || note.soap_subjective || '—', 65)}
                    </span>
                  </td>
                  <td style={{ color: 'rgba(184,193,190,0.5)', fontSize: 12.5 }}>{formatRelativeTime(note.created_at)}</td>
                  <td>
                    <ChevronRight size={14} style={{ color: 'rgba(184,193,190,0.3)' }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <NewNoteModal open={showNew} onClose={() => setShowNew(false)} onCreated={() => fetchNotes()} />
    </div>
  )
}
