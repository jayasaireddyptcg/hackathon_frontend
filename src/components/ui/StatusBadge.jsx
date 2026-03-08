import React from 'react'
import { STATUS_COLORS } from '../../lib/utils'

const LABELS = {
  pending: 'Pending',
  transcribing: 'Transcribing',
  generating: 'Generating',
  review: 'Review',
  approved: 'Approved',
  suggested: 'AI Suggested',
  submitted: 'Submitted',
  finalized: 'Finalized',
  generated: 'Generated',
  failed: 'Failed',
  active: 'Active',
  inactive: 'Inactive',
}

const PULSE_STATUSES = new Set(['pending', 'transcribing', 'generating'])

export default function StatusBadge({ status, size = 'sm' }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS['pending']
  const label = LABELS[status] || status
  const pulse = PULSE_STATUSES.has(status)

  const padding = size === 'sm' ? '3px 9px' : '4px 12px'
  const fontSize = size === 'sm' ? 11 : 12.5

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding,
      borderRadius: 20,
      fontSize,
      fontWeight: 600,
      background: colors.bg,
      color: colors.text,
      border: `1px solid ${colors.border}`,
      whiteSpace: 'nowrap',
      letterSpacing: '0.2px',
    }}>
      <span style={{
        width: 5,
        height: 5,
        borderRadius: '50%',
        background: colors.text,
        flexShrink: 0,
        ...(pulse ? { animation: 'pulse 1.8s ease-in-out infinite' } : {}),
      }} />
      {label}
    </span>
  )
}
