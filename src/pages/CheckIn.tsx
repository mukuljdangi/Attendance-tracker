import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

export function CheckIn() {
  const [params] = useSearchParams()
  const { session, loading: authLoading } = useAuth()
  const [status, setStatus] = useState<'working' | 'done'>('working')
  const [message, setMessage] = useState('')
  const [ok, setOk] = useState(false)

  const eventId = params.get('event')
  const code = params.get('code')

  useEffect(() => {
    if (authLoading) return
    if (!session) return // ProtectedRoute will redirect to login, then back here
    if (!eventId || !code) {
      setMessage('Missing event or code in link.')
      setStatus('done')
      return
    }
    run()
  }, [authLoading, session])

  async function run() {
    const { data, error } = await supabase.rpc('check_in', { p_event_id: eventId, p_code: code })
    if (error) {
      setMessage(error.message)
      setOk(false)
    } else {
      const result = Array.isArray(data) ? data[0] : data
      setMessage(result.message)
      setOk(result.ok)
    }
    setStatus('done')
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16 text-center">
      {status === 'working' ? (
        <p className="text-neutral-500">Checking you in…</p>
      ) : (
        <>
          <p className={`text-lg font-semibold ${ok ? 'text-green-700' : 'text-red-600'}`}>{message}</p>
          {eventId && (
            <Link to={`/events/${eventId}`} className="inline-block mt-4 text-akpsi-maroon font-medium">
              View event
            </Link>
          )}
        </>
      )}
    </div>
  )
}
