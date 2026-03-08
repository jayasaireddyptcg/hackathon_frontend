import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Code2, FileOutput, Shield,
  Users, ScrollText, BarChart3, Settings, LogOut,
  ChevronDown, ChevronRight, Activity, Stethoscope
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../lib/utils'

const DOCTOR_NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/notes', icon: FileText, label: 'SOAP Notes' },
  { to: '/coding', icon: Code2, label: 'Coding Review' },
  { to: '/discharge', icon: FileOutput, label: 'Discharge Summary' },
  { to: '/prior-auth', icon: Shield, label: 'Prior Authorization' },
]

const ADMIN_NAV = [
  { to: '/admin/users', icon: Users, label: 'User Management' },
  { to: '/admin/audit', icon: ScrollText, label: 'Audit Logs' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
]

function NavItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    >
      <Icon size={15} strokeWidth={2} />
      <span>{label}</span>
    </NavLink>
  )
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [adminOpen, setAdminOpen] = useState(false)
  const isAdmin = user?.role === 'admin'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside
      style={{
        width: 224,
        minWidth: 224,
        height: '100vh',
        background: '#020E09',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, #FB3640 0%, #c42030 100%)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(251,54,64,0.3)',
            flexShrink: 0,
          }}>
            <Activity size={16} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' }}>MedAI</div>
            <div style={{ fontSize: 10, color: 'rgba(184,193,190,0.6)', fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Clinical Platform</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        {/* Doctor Section */}
        {!isAdmin && (
          <>
            <div className="section-header" style={{ marginTop: 4 }}>Doctor Portal</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {DOCTOR_NAV.map(item => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          </>
        )}

        {/* Admin Section */}
        {isAdmin ? (
          <>
            <div className="section-header" style={{ marginTop: 4 }}>Admin Portal</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {ADMIN_NAV.map(item => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={{ margin: '16px 0 4px' }}>
              <button
                onClick={() => setAdminOpen(o => !o)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '4px 12px', background: 'none', border: 'none',
                  color: 'rgba(184,193,190,0.5)', cursor: 'pointer', borderRadius: 6,
                  fontSize: 11, fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase',
                  transition: 'color 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(184,193,190,0.8)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(184,193,190,0.5)'}
              >
                {adminOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                Admin
              </button>
            </div>
            {adminOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {ADMIN_NAV.map(item => (
                  <NavItem key={item.to} {...item} />
                ))}
              </div>
            )}
          </>
        )}
      </nav>

      {/* Bottom: User Profile */}
      <div style={{
        padding: '12px 10px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 10px', borderRadius: 10,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #FB3640, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0,
          }}>
            {getInitials(user?.first_name, user?.last_name)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.role === 'doctor' ? 'Dr. ' : ''}{user?.first_name} {user?.last_name}
            </div>
            <div style={{ fontSize: 10.5, color: 'rgba(184,193,190,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.specialty || user?.role}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(184,193,190,0.4)', padding: 4, borderRadius: 4,
              display: 'flex', alignItems: 'center', transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#FB3640'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(184,193,190,0.4)'}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
