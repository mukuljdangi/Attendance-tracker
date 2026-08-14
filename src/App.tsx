import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Navbar } from './components/Navbar'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { MemberDashboard } from './pages/MemberDashboard'
import { EventsList } from './pages/EventsList'
import { EventDetail } from './pages/EventDetail'
import { CheckIn } from './pages/CheckIn'
import { ExecNewEvent } from './pages/ExecNewEvent'
import { ExecMembers } from './pages/ExecMembers'

export default function App() {
  const { session, loading } = useAuth()

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/signup" element={session ? <Navigate to="/dashboard" replace /> : <Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MemberDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <EventsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/:id"
          element={
            <ProtectedRoute>
              <EventDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkin"
          element={
            <ProtectedRoute>
              <CheckIn />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exec/new-event"
          element={
            <ProtectedRoute requireExec>
              <ExecNewEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exec/members"
          element={
            <ProtectedRoute requireExec>
              <ExecMembers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={loading ? null : <Navigate to={session ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </>
  )
}
