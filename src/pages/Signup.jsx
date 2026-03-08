import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, Brain, Stethoscope, Shield } from 'lucide-react'
import { authApi } from '../api'

export default function Signup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: 'doctor'
  })
  const [showPass, setShowPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const validateForm = () => {
    if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
      setError('All fields are required')
      return false
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!validateForm()) return

    setLoading(true)
    try {
      await authApi.register({
        email: formData.email,
        password: formData.password,
        first_name: formData.firstName,
        last_name: formData.lastName,
        role: formData.role
      })
      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. User may already exist.')
    } finally {
      setLoading(false)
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
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(251,54,64,0.08) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px 80px',
        maxWidth: 560,
      }}>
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
            Join the future of<br />
            <span style={{ color: '#FB3640' }}>clinical documentation.</span>
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(184,193,190,0.65)', lineHeight: 1.6, maxWidth: 380 }}>
            Create your account and start reducing documentation time by 60%. Powered by Claude AI for automated clinical workflows.
          </p>
        </div>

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

      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
      }}>
        <div style={{
          width: '100%',
          maxWidth: 440,
          background: '#051E16',
          border: '1px solid rgba(255,255,255,0.09)',
          borderRadius: 20,
          padding: '36px 32px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
        }}>
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Create your account</h2>
            <p style={{ fontSize: 13, color: 'rgba(184,193,190,0.55)' }}>
              Already have an account? <Link to="/login" style={{ color: '#FB3640', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
            </p>
          </div>

          {success ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
              padding: '32px 20px',
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.25)',
              borderRadius: 12,
            }}>
              <CheckCircle2 size={48} style={{ color: '#10B981' }} />
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#10B981', marginBottom: 6 }}>Account created successfully!</h3>
                <p style={{ fontSize: 13, color: 'rgba(184,193,190,0.7)' }}>Redirecting to login...</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    className="input-field"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    className="input-field"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  name="email"
                  className="input-field"
                  placeholder="doctor@clinic.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="form-label">Role</label>
                <select
                  name="role"
                  className="input-field"
                  value={formData.role}
                  onChange={handleChange}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                  <option value="nurse">Nurse</option>
                </select>
              </div>

              <div>
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    className="input-field"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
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
                <p style={{ fontSize: 11, color: 'rgba(184,193,190,0.4)', marginTop: 4 }}>
                  Must be at least 8 characters
                </p>
              </div>

              <div>
                <label className="form-label">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    name="confirmPassword"
                    className="input-field"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    style={{ paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(v => !v)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'rgba(184,193,190,0.4)', padding: 4, display: 'flex', alignItems: 'center',
                      transition: 'color 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'rgba(184,193,190,0.8)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(184,193,190,0.4)'}
                  >
                    {showConfirmPass ? <EyeOff size={14} /> : <Eye size={14} />}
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
                {loading ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Creating account...</> : 'Create account'}
              </button>
            </form>
          )}

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 11.5, color: 'rgba(184,193,190,0.35)' }}>
            Protected by 256-bit encryption · HIPAA compliant
          </p>
        </div>
      </div>
    </div>
  )
}
