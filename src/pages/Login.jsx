import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, Eye, EyeOff, Loader2, AlertCircle, Stethoscope, Brain, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      navigate(user.role === 'admin' ? '/admin/users' : '/dashboard')
    } catch (err) {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'doctor') {
      setEmail('dr.chen@medrivershealth.com')
      setPassword('Demo1234!')
    } else {
      setEmail('admin@medrivershealth.com')
      setPassword('Admin1234!')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000F08',
      display: 'flex',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background grid/glow */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(251,54,64,0.08) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Left panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px 80px',
        maxWidth: 560,
      }}>
        {/* Logo */}
        <div style={{ marginBottom: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
            <div style={{
              width: 42, height: 42,
              background: 'linear-gradient(135deg, #FB3640 0%, #c42030 100%)',
              borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(251,54,64,0.35)',
            }}>
              <Activity size={20} color="#fff" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>MedAI</div>
              <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.5)', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase' }}>Clinical Platform</div>
            </div>
          </div>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', letterSpacing: '-0.8px', lineHeight: 1.2, marginBottom: 12 }}>
            AI-assisted clinical<br />
            <span style={{ color: '#FB3640' }}>documentation.</span>
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(184,193,190,0.65)', lineHeight: 1.6, maxWidth: 380 }}>
            Reduce documentation time by 60%. Automated SOAP notes, ICD/CPT coding, discharge summaries, and prior authorizations — powered by Claude AI.
          </p>
        </div>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { icon: Brain, text: 'AI-generated SOAP notes from audio', color: '#8B5CF6' },
            { icon: Stethoscope, text: 'ICD-10 & CPT coding with confidence scores', color: '#3B82F6' },
            { icon: Shield, text: 'HIPAA-compliant audit trail & security', color: '#10B981' },
          ].map(({ icon: Icon, text, color }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: `${color}15`,
                border: `1px solid ${color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Icon size={14} style={{ color }} />
              </div>
              <span style={{ fontSize: 13.5, color: 'rgba(184,193,190,0.7)' }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
      }}>
        <div style={{
          width: '100%',
          maxWidth: 400,
          background: '#051E16',
          border: '1px solid rgba(255,255,255,0.09)',
          borderRadius: 20,
          padding: '36px 32px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
        }}>
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Sign in to MedAI</h2>
            <p style={{ fontSize: 13, color: 'rgba(184,193,190,0.55)' }}>Enter your credentials to access the platform</p>
          </div>

          {/* Demo quick-fill */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <button
              type="button"
              onClick={() => fillDemo('doctor')}
              style={{
                flex: 1, padding: '7px 12px', fontSize: 11.5, fontWeight: 600,
                background: 'rgba(251,54,64,0.08)', color: '#FB3640',
                border: '1px solid rgba(251,54,64,0.2)', borderRadius: 8, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(251,54,64,0.14)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(251,54,64,0.08)'}
            >
              Demo: Doctor
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              style={{
                flex: 1, padding: '7px 12px', fontSize: 11.5, fontWeight: 600,
                background: 'rgba(59,130,246,0.08)', color: '#3B82F6',
                border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.14)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.08)'}
            >
              Demo: Admin
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize: 11, color: 'rgba(184,193,190,0.3)', fontWeight: 500 }}>or enter manually</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="input-field"
                placeholder="doctor@clinic.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label" style={{ margin: 0 }}>Password</label>
                <button type="button" style={{ background: 'none', border: 'none', fontSize: 11.5, color: '#FB3640', cursor: 'pointer', fontWeight: 500 }}>
                  Forgot password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(184,193,190,0.4)', padding: 4, display: 'flex', alignItems: 'center',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(184,193,190,0.8)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(184,193,190,0.4)'}
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 12px',
                background: 'rgba(251,54,64,0.1)',
                border: '1px solid rgba(251,54,64,0.25)',
                borderRadius: 8,
                fontSize: 12.5,
                color: '#FB3640',
              }}>
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '11px 20px',
                background: loading ? 'rgba(251,54,64,0.5)' : '#FB3640',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s ease',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(251,54,64,0.3)',
                marginTop: 4,
              }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#e52d38'; e.currentTarget.style.transform = 'translateY(-1px)' } }}
              onMouseLeave={e => { e.currentTarget.style.background = loading ? 'rgba(251,54,64,0.5)' : '#FB3640'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              {loading ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Signing in...</> : 'Sign in to MedAI'}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'rgba(184,193,190,0.55)' }}>
            Don't have an account? <Link to="/signup" style={{ color: '#FB3640', textDecoration: 'none', fontWeight: 600 }}>Sign up</Link>
          </p>

          <p style={{ marginTop: 12, textAlign: 'center', fontSize: 11.5, color: 'rgba(184,193,190,0.35)' }}>
            Protected by 256-bit encryption · HIPAA compliant
          </p>
        </div>
      </div>
    </div>
  )
}
