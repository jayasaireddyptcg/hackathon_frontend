import React from 'react'
import { Loader2 } from 'lucide-react'

export default function LoadingSpinner({ size = 20, label = '', fullPage = false }) {
  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <Loader2 size={size} style={{ color: '#FB3640', animation: 'spin 1s linear infinite' }} />
      {label && <span style={{ fontSize: 13, color: 'rgba(184,193,190,0.6)', fontWeight: 500 }}>{label}</span>}
    </div>
  )

  if (fullPage) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flex: 1, minHeight: 300,
      }}>
        {content}
      </div>
    )
  }

  return content
}
