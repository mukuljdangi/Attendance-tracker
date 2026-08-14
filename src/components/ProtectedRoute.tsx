import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ReactNode } from 'react'

export function ProtectedRoute({
  children,
  requireExec = false,
}: {
  children: ReactNode
  requireExec?: boolean
}) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="flex items-center justify-center h-screen text-neutral-500">Loading…</div>
  }

  if (!session) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }

  if (requireExec && profile?.role !== 'exec') {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
