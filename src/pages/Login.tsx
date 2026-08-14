import { FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase, isDemoMode } from '../lib/supabaseClient'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const [params] = useSearchParams()

  async function doSignIn(loginEmail: string, loginPassword: string) {
    setError(null)
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate(params.get('next') || '/dashboard')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    doSignIn(email, password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-6 border border-neutral-200">
        <h1 className="text-2xl font-serif font-bold text-akpsi-maroon text-center mb-1">AKΨ Attendance</h1>
        <p className="text-center text-sm text-neutral-500 mb-6">Sign in to view your points</p>

        {isDemoMode && (
          <div className="mb-5 rounded-lg border border-akpsi-gold/50 bg-amber-50 p-3">
            <p className="text-xs font-semibold text-amber-800 mb-2">
              Demo mode — no Supabase project connected yet. Try it out:
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => doSignIn('member@demo.akpsi', 'demo1234')}
                className="flex-1 text-xs font-medium bg-white border border-amber-300 text-amber-800 rounded py-2 disabled:opacity-50"
              >
                Sign in as Member
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => doSignIn('exec@demo.akpsi', 'demo1234')}
                className="flex-1 text-xs font-medium bg-white border border-amber-300 text-amber-800 rounded py-2 disabled:opacity-50"
              >
                Sign in as Exec
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-akpsi-maroon text-white rounded py-2 font-medium disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="text-center text-sm text-neutral-500 mt-4">
          New member?{' '}
          <Link
            to={`/signup${params.get('next') ? `?next=${encodeURIComponent(params.get('next')!)}` : ''}`}
            className="text-akpsi-maroon font-medium"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
