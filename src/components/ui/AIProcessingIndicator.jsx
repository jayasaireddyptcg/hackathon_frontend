import React from 'react'
import { Cpu, CheckCircle2, XCircle, Loader2, Mic, Sparkles } from 'lucide-react'

const STEPS = {
  pending: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Starting transcription...', active: true },
    { id: 'generate', label: 'SOAP generation', done: false },
    { id: 'review', label: 'Ready for review', done: false },
  ],
  transcribing: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Transcribing audio...', active: true },
    { id: 'generate', label: 'SOAP generation', done: false },
    { id: 'review', label: 'Ready for review', done: false },
  ],
  generating: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Transcription complete', done: true },
    { id: 'generate', label: 'Generating SOAP note...', active: true },
    { id: 'review', label: 'Ready for review', done: false },
  ],
  review: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Transcription complete', done: true },
    { id: 'generate', label: 'SOAP note generated', done: true },
    { id: 'review', label: 'Awaiting doctor review', active: true },
  ],
  approved: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Transcription complete', done: true },
    { id: 'generate', label: 'SOAP note generated', done: true },
    { id: 'review', label: 'Note approved', done: true },
  ],
  failed: [
    { id: 'upload', label: 'Audio uploaded', done: true },
    { id: 'transcribe', label: 'Processing failed', error: true },
    { id: 'generate', label: 'SOAP generation', done: false },
    { id: 'review', label: 'Ready for review', done: false },
  ],
}

const STEP_ICONS = {
  upload: Mic,
  transcribe: Cpu,
  generate: Sparkles,
  review: CheckCircle2,
}

function StepIcon({ step }) {
  const Icon = STEP_ICONS[step.id] || Cpu
  if (step.error) return <XCircle size={14} style={{ color: '#FB3640', flexShrink: 0 }} />
  if (step.done) return <CheckCircle2 size={14} style={{ color: '#10B981', flexShrink: 0 }} />
  if (step.active) return <Loader2 size={14} style={{ color: '#8B5CF6', flexShrink: 0, animation: 'spin 1s linear infinite' }} />
  return <Icon size={14} style={{ color: 'rgba(184,193,190,0.3)', flexShrink: 0 }} />
}

export default function AIProcessingIndicator({ status = 'pending', compact = false }) {
  const steps = STEPS[status] || STEPS.pending
  const activeStep = steps.find(s => s.active)
  const isProcessing = ['pending', 'transcribing', 'generating'].includes(status)

  if (compact) {
    return (
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '5px 12px',
        background: isProcessing ? 'rgba(139,92,246,0.1)' : status === 'approved' ? 'rgba(16,185,129,0.1)' : 'rgba(251,54,64,0.1)',
        border: `1px solid ${isProcessing ? 'rgba(139,92,246,0.25)' : status === 'approved' ? 'rgba(16,185,129,0.25)' : 'rgba(251,54,64,0.25)'}`,
        borderRadius: 8,
      }}>
        {isProcessing && <Loader2 size={12} style={{ color: '#8B5CF6', animation: 'spin 1s linear infinite' }} />}
        {status === 'approved' && <CheckCircle2 size={12} style={{ color: '#10B981' }} />}
        {status === 'failed' && <XCircle size={12} style={{ color: '#FB3640' }} />}
        <span style={{ fontSize: 11.5, fontWeight: 600, color: isProcessing ? '#8B5CF6' : status === 'approved' ? '#10B981' : '#FB3640' }}>
          {activeStep?.label || (status === 'approved' ? 'Processing complete' : 'AI Processing')}
        </span>
      </div>
    )
  }

  return (
    <div style={{
      padding: 16,
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Cpu size={14} style={{ color: '#8B5CF6' }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: '#fff', letterSpacing: '0.2px' }}>
          AI Processing Pipeline
        </span>
        {isProcessing && (
          <div style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 10.5, color: '#8B5CF6', fontWeight: 600,
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#8B5CF6', animation: 'pulse 1.5s infinite' }} />
            Processing
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {steps.map((step, idx) => (
          <div key={step.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            opacity: step.done || step.active || step.error ? 1 : 0.35,
          }}>
            <StepIcon step={step} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: 12.5,
                color: step.error ? '#FB3640' : step.done ? '#10B981' : step.active ? '#fff' : '#B8C1BE',
                fontWeight: step.active ? 600 : 400,
              }}>
                {step.label}
              </div>
            </div>
            {step.active && isProcessing && (
              <div style={{
                height: 2,
                width: 40,
                background: 'rgba(139,92,246,0.15)',
                borderRadius: 1,
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  background: '#8B5CF6',
                  borderRadius: 1,
                  animation: 'progressSlide 1.5s ease-in-out infinite',
                }} />
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes progressSlide {
          0% { width: 0%; margin-left: 0%; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}
