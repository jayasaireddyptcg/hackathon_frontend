import React from 'react'
import { getConfidenceColor } from '../../lib/utils'

export default function ConfidenceBar({ score, showLabel = true, height = 4 }) {
  const pct = Math.round(score * 100)
  const color = getConfidenceColor(score)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
      <div style={{
        flex: 1,
        height,
        background: 'rgba(255,255,255,0.07)',
        borderRadius: height / 2,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: height / 2,
          boxShadow: `0 0 6px ${color}60`,
          transition: 'width 0.5s ease',
        }} />
      </div>
      {showLabel && (
        <span style={{
          fontSize: 11.5,
          fontWeight: 700,
          color,
          minWidth: 32,
          textAlign: 'right',
        }}>
          {pct}%
        </span>
      )}
    </div>
  )
}
