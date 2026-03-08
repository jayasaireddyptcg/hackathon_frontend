import { clsx } from 'clsx'

export function cn(...inputs) {
  return clsx(inputs)
}

export function formatRelativeTime(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getInitials(firstName, lastName) {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase()
}

export function truncate(str, maxLen = 80) {
  if (!str) return ''
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str
}

export const STATUS_COLORS = {
  pending: { bg: 'rgba(245,158,11,0.12)', text: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
  transcribing: { bg: 'rgba(59,130,246,0.12)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)' },
  generating: { bg: 'rgba(139,92,246,0.12)', text: '#8B5CF6', border: 'rgba(139,92,246,0.25)' },
  review: { bg: 'rgba(251,54,64,0.12)', text: '#FB3640', border: 'rgba(251,54,64,0.25)' },
  approved: { bg: 'rgba(16,185,129,0.12)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
  suggested: { bg: 'rgba(59,130,246,0.12)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)' },
  submitted: { bg: 'rgba(16,185,129,0.12)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
  finalized: { bg: 'rgba(16,185,129,0.12)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
  generated: { bg: 'rgba(59,130,246,0.12)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)' },
  failed: { bg: 'rgba(251,54,64,0.12)', text: '#FB3640', border: 'rgba(251,54,64,0.25)' },
  active: { bg: 'rgba(16,185,129,0.12)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
  inactive: { bg: 'rgba(184,193,190,0.1)', text: '#B8C1BE', border: 'rgba(184,193,190,0.2)' },
}

export const ACTION_COLORS = {
  NOTE_APPROVED: { color: '#10B981' },
  NOTE_CREATED: { color: '#3B82F6' },
  NOTE_VIEWED: { color: '#B8C1BE' },
  CODING_SUBMITTED: { color: '#8B5CF6' },
  DISCHARGE_FINALIZED: { color: '#10B981' },
  PRIOR_AUTH_INITIATED: { color: '#F59E0B' },
  USER_CREATED: { color: '#3B82F6' },
  USER_DEACTIVATED: { color: '#FB3640' },
  USER_UPDATED: { color: '#F59E0B' },
  LOGIN: { color: '#B8C1BE' },
}

export function getConfidenceColor(score) {
  if (score >= 0.9) return '#10B981'
  if (score >= 0.75) return '#F59E0B'
  return '#FB3640'
}
