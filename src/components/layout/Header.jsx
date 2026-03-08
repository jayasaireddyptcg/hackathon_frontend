import React, { useState } from 'react'
import { Search, Bell, ChevronDown, Wifi, WifiOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../lib/utils'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Clinical overview & pending tasks' },
  '/notes': { title: 'SOAP Notes', subtitle: 'AI-assisted clinical documentation' },
  '/coding': { title: 'Coding Review', subtitle: 'ICD-10 & CPT code management' },
  '/discharge': { title: 'Discharge Summary', subtitle: 'Patient discharge documentation' },
  '/prior-auth': { title: 'Prior Authorization', subtitle: 'Insurance authorization requests' },
  '/admin/users': { title: 'User Management', subtitle: 'Manage clinic staff & roles' },
  '/admin/audit': { title: 'Audit Logs', subtitle: 'System activity & compliance trail' },
  '/admin/analytics': { title: 'Analytics', subtitle: 'Platform performance metrics' },
}

export default function Header({ pathname }) {
  const { user } = useAuth()
  const [searchFocused, setSearchFocused] = useState(false)
  const page = Object.entries(PAGE_TITLES).find(([key]) => pathname.startsWith(key))?.[1]
    || { title: 'MedAI', subtitle: 'Clinical documentation platform' }

  return (
    <header style={{
      height: 60,
      background: 'rgba(0,15,8,0.95)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 16,
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 20,
    }}>
      {/* Page Title */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '-0.2px' }}>
          {page.title}
        </div>
        <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.55)', fontWeight: 400 }}>
          {page.subtitle}
        </div>
      </div>

      {/* Search */}
      <div style={{
        position: 'relative',
        width: 260,
        transition: 'width 0.2s ease',
      }}>
        <Search
          size={14}
          style={{
            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
            color: 'rgba(184,193,190,0.4)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="Search patients, notes..."
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          style={{
            width: '100%',
            paddingLeft: 30, paddingRight: 12,
            paddingTop: 7, paddingBottom: 7,
            background: searchFocused ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${searchFocused ? 'rgba(251,54,64,0.35)' : 'rgba(255,255,255,0.07)'}`,
            borderRadius: 8,
            color: '#fff',
            fontSize: 12.5,
            outline: 'none',
            transition: 'all 0.15s ease',
            boxShadow: searchFocused ? '0 0 0 3px rgba(251,54,64,0.1)' : 'none',
          }}
        />
        <span style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          fontSize: 10, color: 'rgba(184,193,190,0.3)', fontWeight: 500,
          background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: 4,
          border: '1px solid rgba(255,255,255,0.06)',
        }}>⌘K</span>
      </div>

      {/* Demo Mode Badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 20,
        background: 'rgba(245,158,11,0.1)',
        border: '1px solid rgba(245,158,11,0.25)',
      }}>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#F59E0B', animation: 'pulse 2s infinite' }} />
        <span style={{ fontSize: 10.5, fontWeight: 600, color: '#F59E0B', letterSpacing: '0.3px' }}>DEMO</span>
      </div>

      {/* Notifications */}
      <button style={{
        position: 'relative',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 8,
        padding: '7px 8px',
        cursor: 'pointer',
        color: 'rgba(184,193,190,0.7)',
        display: 'flex', alignItems: 'center',
        transition: 'all 0.15s ease',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fff' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(184,193,190,0.7)' }}
      >
        <Bell size={15} />
        <span style={{
          position: 'absolute', top: 4, right: 4,
          width: 6, height: 6, borderRadius: '50%',
          background: '#FB3640',
          border: '1.5px solid #000F08',
        }} />
      </button>

      {/* Profile */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '5px 10px 5px 6px',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 8,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
      >
        <div style={{
          width: 26, height: 26, borderRadius: '50%',
          background: 'linear-gradient(135deg, #FB3640, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 700, color: '#fff',
        }}>
          {getInitials(user?.first_name, user?.last_name)}
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>
            {user?.role === 'doctor' ? 'Dr. ' : ''}{user?.first_name}
          </div>
          <div style={{ fontSize: 10, color: 'rgba(184,193,190,0.5)', textTransform: 'capitalize' }}>
            {user?.role}
          </div>
        </div>
        <ChevronDown size={12} style={{ color: 'rgba(184,193,190,0.4)' }} />
      </div>
    </header>
  )
}
