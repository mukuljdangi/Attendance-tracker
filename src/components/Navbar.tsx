import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function Navbar() {
  const { profile, signOut, session } = useAuth()
  const navigate = useNavigate()

  if (!session) return null

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <nav className="bg-akpsi-maroon text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow">
      <Link to="/dashboard" className="font-serif font-bold text-lg tracking-wide">
        AKΨ Attendance
      </Link>
      <div className="flex items-center gap-4 text-sm">
        <Link to="/events" className="hover:text-akpsi-gold">
          Events
        </Link>
        {profile?.role === 'exec' && (
          <>
            <Link to="/exec/new-event" className="hover:text-akpsi-gold">
              New Event
            </Link>
            <Link to="/exec/members" className="hover:text-akpsi-gold">
              Members
            </Link>
          </>
        )}
        <span className="hidden sm:inline text-neutral-200">{profile?.full_name}</span>
        <button onClick={handleSignOut} className="bg-akpsi-gold text-akpsi-maroon px-3 py-1 rounded font-medium">
          Sign out
        </button>
      </div>
    </nav>
  )
}
