import React, { useState, useEffect } from 'react'
import {
  BarChart3, TrendingUp, Users, FileText, Code2,
  FileOutput, Shield, Calendar, RefreshCw, Activity
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import { adminApi } from '../../api/index'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { mockNotesOverTime, mockCodingAccuracy, mockEncountersByType, mockActiveDoctorsTrend } from '../../lib/mockData'

const CHART_COLORS = {
  red: '#FB3640',
  blue: '#3B82F6',
  green: '#10B981',
  purple: '#8B5CF6',
  amber: '#F59E0B',
  cyan: '#06B6D4',
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#051E16',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 8, padding: '10px 14px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.6)', marginBottom: 6 }}>{label}</div>
      {payload.map(entry => (
        <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color }} />
          <span style={{ fontSize: 12, color: 'rgba(184,193,190,0.8)' }}>{entry.name}:</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{typeof entry.value === 'number' && entry.name?.includes('accuracy') ? `${entry.value}%` : entry.value}</span>
        </div>
      ))}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, change, color, subtitle }) {
  const isPositive = change > 0
  return (
    <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: `${color}15`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} style={{ color }} />
        </div>
        {change !== undefined && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: isPositive ? 'rgba(16,185,129,0.1)' : 'rgba(251,54,64,0.1)',
            color: isPositive ? '#10B981' : '#FB3640',
          }}>
            <TrendingUp size={10} style={{ transform: isPositive ? 'none' : 'scaleY(-1)' }} />
            {isPositive ? '+' : ''}{change}%
          </div>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', lineHeight: 1, marginBottom: 6 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{label}</div>
      {subtitle && <div style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>{subtitle}</div>}
    </div>
  )
}

function ChartCard({ title, children, height = 220, action }) {
  return (
    <div style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{title}</span>
        {action}
      </div>
      <div style={{ padding: '20px 16px 16px', height }}>
        {children}
      </div>
    </div>
  )
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30d')
  const [refreshing, setRefreshing] = useState(false)

  const fetchAnalytics = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const data = await adminApi.getAnalytics()
      setAnalytics(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchAnalytics() }, [])

  if (loading) return <LoadingSpinner fullPage label="Loading analytics..." />

  const { notes, coding, discharge, prior_auth, platform } = analytics || {}

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      {/* Header controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['7d', '30d', '90d'].map(p => (
            <button key={p} onClick={() => setPeriod(p)} style={{
              padding: '6px 14px',
              background: period === p ? '#FB3640' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${period === p ? '#FB3640' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 7, cursor: 'pointer',
              color: period === p ? '#fff' : 'rgba(184,193,190,0.6)',
              fontSize: 12.5, fontWeight: 600, transition: 'all 0.15s',
            }}>
              {p === '7d' ? '7 days' : p === '30d' ? '30 days' : '90 days'}
            </button>
          ))}
        </div>
        <button
          onClick={() => fetchAnalytics(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, cursor: 'pointer', color: 'rgba(184,193,190,0.7)', fontSize: 12.5, fontWeight: 500, transition: 'all 0.15s' }}
        >
          <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
        <StatCard icon={FileText} label="Notes Generated" value={notes?.total || 0} change={12.4} color={CHART_COLORS.red} subtitle={`${notes?.approved || 0} approved · ${notes?.failed || 0} failed`} />
        <StatCard icon={Code2} label="Coding Accuracy" value={`${coding?.accuracy_pct || 0}%`} change={2.1} color={CHART_COLORS.purple} subtitle={`${coding?.submitted || 0} of ${coding?.total || 0} submitted`} />
        <StatCard icon={Users} label="Active Doctors" value={platform?.active_doctors || 0} change={8.3} color={CHART_COLORS.blue} subtitle={`${platform?.total_encounters || 0} total encounters`} />
        <StatCard icon={Activity} label="Approval Rate" value={`${notes?.approval_rate_pct || 0}%`} change={0.8} color={CHART_COLORS.green} subtitle="Notes approved on first review" />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <ChartCard
          title="Notes Generated Over Time"
          height={240}
          action={
            <div style={{ display: 'flex', gap: 12 }}>
              {[{ label: 'Generated', color: CHART_COLORS.red }, { label: 'Approved', color: CHART_COLORS.green }].map(l => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
                  <span style={{ fontSize: 11, color: 'rgba(184,193,190,0.5)' }}>{l.label}</span>
                </div>
              ))}
            </div>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockNotesOverTime} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="gradNotes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.red} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={CHART_COLORS.red} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradApproved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.green} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={CHART_COLORS.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="notes" name="Generated" stroke={CHART_COLORS.red} fill="url(#gradNotes)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="approved" name="Approved" stroke={CHART_COLORS.green} fill="url(#gradApproved)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Coding Accuracy Trend" height={240}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockCodingAccuracy} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[80, 100]} tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="accuracy" name="accuracy %" fill={CHART_COLORS.purple} radius={[4, 4, 0, 0]}>
                {mockCodingAccuracy.map((entry, index) => (
                  <Cell key={index} fill={entry.accuracy >= 94 ? CHART_COLORS.green : entry.accuracy >= 90 ? CHART_COLORS.purple : CHART_COLORS.amber} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 16, marginBottom: 16 }}>
        <ChartCard title="Encounters by Type" height={260}>
          <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 16 }}>
            <ResponsiveContainer width="55%" height="100%">
              <PieChart>
                <Pie data={mockEncountersByType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {mockEncountersByType.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {mockEncountersByType.map(item => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: 'rgba(184,193,190,0.7)' }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{item.value}</span>
                </div>
              ))}
              <div style={{ marginTop: 4, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11.5, color: 'rgba(184,193,190,0.45)' }}>Total</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{mockEncountersByType.reduce((s, i) => s + i.value, 0)}</span>
                </div>
              </div>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Active Doctors Trend" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockActiveDoctorsTrend} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="week" tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#B8C1BE', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="doctors" name="Active Doctors" stroke={CHART_COLORS.blue} strokeWidth={2.5} dot={{ fill: CHART_COLORS.blue, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Summary metrics grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { icon: FileText, label: 'Notes Total', value: notes?.total || 0, sub: `${notes?.approval_rate_pct || 0}% approval rate`, color: CHART_COLORS.red },
          { icon: Code2, label: 'Coding Submitted', value: coding?.submitted || 0, sub: `of ${coding?.total || 0} generated`, color: CHART_COLORS.purple },
          { icon: FileOutput, label: 'Discharges Finalized', value: discharge?.finalized || 0, sub: `of ${discharge?.total || 0} total`, color: CHART_COLORS.amber },
          { icon: Shield, label: 'Prior Auth Requests', value: prior_auth?.total || 0, sub: 'last 30 days', color: CHART_COLORS.blue },
        ].map(item => (
          <div key={item.label} style={{ background: '#051E16', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${item.color}12`, border: `1px solid ${item.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <item.icon size={17} style={{ color: item.color }} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>{item.value}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginTop: 1 }}>{item.label}</div>
              <div style={{ fontSize: 11, color: 'rgba(184,193,190,0.45)', marginTop: 1 }}>{item.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
