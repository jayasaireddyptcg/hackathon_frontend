import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/doctor/Dashboard'
import NotesList from './pages/doctor/NotesList'
import SOAPWorkspace from './pages/doctor/SOAPWorkspace'
import CodingReview from './pages/doctor/CodingReview'
import DischargeSummary from './pages/doctor/DischargeSummary'
import PriorAuth from './pages/doctor/PriorAuth'
import UserManagement from './pages/admin/UserManagement'
import AuditLogs from './pages/admin/AuditLogs'
import Analytics from './pages/admin/Analytics'
import LoadingSpinner from './components/ui/LoadingSpinner'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#000F08' }}>
        <LoadingSpinner size={28} label="Loading MedAI..." />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <Layout>{children}</Layout>
}

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#000F08' }}>
        <LoadingSpinner size={28} label="Loading MedAI..." />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin/users" replace />
  return <Navigate to="/dashboard" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<RootRedirect />} />

      {/* Doctor Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      } />
      <Route path="/notes" element={
        <ProtectedRoute><NotesList /></ProtectedRoute>
      } />
      <Route path="/notes/:id" element={
        <ProtectedRoute><SOAPWorkspace /></ProtectedRoute>
      } />
      <Route path="/coding" element={
        <ProtectedRoute><CodingReview /></ProtectedRoute>
      } />
      <Route path="/coding/:encounterId" element={
        <ProtectedRoute><CodingReview /></ProtectedRoute>
      } />
      <Route path="/discharge" element={
        <ProtectedRoute><DischargeSummary /></ProtectedRoute>
      } />
      <Route path="/discharge/:id" element={
        <ProtectedRoute><DischargeSummary /></ProtectedRoute>
      } />
      <Route path="/prior-auth" element={
        <ProtectedRoute><PriorAuth /></ProtectedRoute>
      } />
      <Route path="/prior-auth/:id" element={
        <ProtectedRoute><PriorAuth /></ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/users" element={
        <ProtectedRoute adminOnly><UserManagement /></ProtectedRoute>
      } />
      <Route path="/admin/audit" element={
        <ProtectedRoute adminOnly><AuditLogs /></ProtectedRoute>
      } />
      <Route path="/admin/analytics" element={
        <ProtectedRoute adminOnly><Analytics /></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
